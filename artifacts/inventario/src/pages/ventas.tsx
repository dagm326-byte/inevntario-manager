import { useState } from "react";
import { 
  useListProducts, 
  useListSales, 
  useCreateSale,
  useGetBcvRate,
  getListSalesQueryKey,
  getListProductsQueryKey,
  getGetDashboardQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Product } from "@workspace/api-client-react/src/generated/api.schemas";
import { ShoppingCart, Plus, Minus, Trash2, Search, FileText } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface CartItem {
  product: Product;
  quantity: number;
}

export default function VentasPage() {
  const { data: products } = useListProducts();
  const { data: sales, isLoading: isLoadingSales } = useListSales();
  const { data: bcvRate } = useGetBcvRate();
  const createSaleMutation = useCreateSale();
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [note, setNote] = useState("");

  const filteredProducts = products?.filter(p => 
    p.stock > 0 && (p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()))
  );

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast({ title: "Stock insuficiente", variant: "destructive" });
          return prev;
        }
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          if (newQty < 1) return item;
          if (newQty > item.product.stock) {
            toast({ title: "Stock insuficiente", variant: "destructive" });
            return item;
          }
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const cartTotalUsd = cart.reduce((sum, item) => sum + (item.product.priceUsd * item.quantity), 0);
  const cartTotalBs = bcvRate ? cartTotalUsd * bcvRate.rate : 0;

  const handleRegisterSale = () => {
    if (cart.length === 0) return;

    createSaleMutation.mutate({
      data: {
        note: note || undefined,
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        }))
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSalesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
        setCart([]);
        setNote("");
        toast({ title: "Venta registrada exitosamente" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Nueva Venta</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Productos Panel */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center bg-muted/50 rounded-md px-3 border border-border/50">
                <Search className="h-4 w-4 text-muted-foreground mr-2" />
                <Input 
                  placeholder="Buscar producto para agregar..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="border-0 bg-transparent focus-visible:ring-0 shadow-none px-0"
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto p-0">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-4">
                {filteredProducts?.map(product => (
                  <button
                    key={product.id}
                    className="flex flex-col text-left p-3 border rounded-lg hover:border-primary hover:bg-muted/30 transition-all active:scale-[0.98]"
                    onClick={() => addToCart(product)}
                    data-testid={`btn-add-to-cart-${product.id}`}
                  >
                    <span className="font-medium text-sm line-clamp-2 mb-1">{product.name}</span>
                    <div className="flex justify-between w-full mt-auto pt-2 items-center">
                      <span className="text-primary font-bold">${product.priceUsd.toFixed(2)}</span>
                      <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                        Stock: {product.stock}
                      </span>
                    </div>
                  </button>
                ))}
                {filteredProducts?.length === 0 && (
                  <div className="col-span-full py-8 text-center text-muted-foreground text-sm">
                    No se encontraron productos disponibles.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Carrito Panel */}
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col h-[600px]">
            <CardHeader className="bg-primary/5 pb-4 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <ShoppingCart className="h-5 w-5" />
                Factura Actual
              </CardTitle>
            </CardHeader>
            
            <CardContent className="flex-1 overflow-auto p-4 flex flex-col gap-3">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-sm opacity-60">
                  <ShoppingCart className="h-12 w-12 mb-3" />
                  <p>El carrito está vacío</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.product.id} className="flex flex-col gap-2 p-3 border rounded-lg bg-card">
                    <div className="flex justify-between font-medium text-sm">
                      <span className="line-clamp-1 pr-2">{item.product.name}</span>
                      <span>${(item.product.priceUsd * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <div className="flex items-center gap-1 bg-muted rounded-md p-0.5">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, -1)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="text-xs w-6 text-center font-medium">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, 1)}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10" onClick={() => removeFromCart(item.product.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>

            <CardFooter className="flex-col border-t bg-muted/20 p-4 gap-4">
              <div className="w-full">
                <Label htmlFor="note" className="text-xs text-muted-foreground mb-1 block">Nota de venta (opcional)</Label>
                <Input 
                  id="note" 
                  value={note} 
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ej: Pago mixto..."
                  className="h-8 text-sm bg-background"
                />
              </div>

              <div className="flex flex-col w-full gap-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total USD:</span>
                  <span className="font-bold text-lg">${cartTotalUsd.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Bs:</span>
                  <span className="font-medium">Bs. {cartTotalBs.toFixed(2)}</span>
                </div>
              </div>
              
              <Button 
                className="w-full h-12 text-md" 
                size="lg"
                disabled={cart.length === 0 || createSaleMutation.isPending}
                onClick={handleRegisterSale}
                data-testid="btn-process-sale"
              >
                {createSaleMutation.isPending ? "Procesando..." : "Procesar Venta"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight mb-4 flex items-center gap-2">
          <FileText className="h-6 w-6" />
          Últimas Ventas
        </h2>
        <div className="border rounded-md bg-card overflow-hidden">
          {isLoadingSales ? (
            <div className="p-8 text-center text-muted-foreground">Cargando historial...</div>
          ) : sales?.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No hay ventas registradas.</div>
          ) : (
            <div className="divide-y">
              {sales?.slice(0, 10).map((sale) => (
                <div key={sale.id} className="p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex flex-wrap justify-between items-start gap-4 mb-2">
                    <div>
                      <div className="font-medium text-sm">Factura #{sale.id.toString().padStart(5, '0')}</div>
                      <div className="text-xs text-muted-foreground">{new Date(sale.createdAt).toLocaleString("es-VE")}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-primary">${sale.totalUsd.toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">Bs. {sale.totalBs.toFixed(2)} (Tasa: {sale.bcvRate})</div>
                    </div>
                  </div>
                  <div className="text-sm bg-background border rounded p-2 mt-2">
                    <span className="text-xs font-semibold text-muted-foreground block mb-1">Artículos:</span>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {sale.items.map((item, idx) => (
                        <div key={idx} className="text-xs flex items-center gap-1">
                          <span className="font-medium">{item.quantity}x</span> 
                          {item.productName}
                        </div>
                      ))}
                    </div>
                    {sale.note && (
                      <div className="mt-2 text-xs italic text-muted-foreground border-t pt-1">
                        Nota: {sale.note}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
