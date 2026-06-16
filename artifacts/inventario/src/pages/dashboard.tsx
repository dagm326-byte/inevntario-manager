import { useGetDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, TrendingUp, AlertTriangle, DollarSign, Wallet } from "lucide-react";

export default function DashboardPage() {
  const { data: dashboard, isLoading } = useGetDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Resumen del Negocio</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return <div>Error al cargar el panel.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Resumen del Negocio</h1>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 py-1.5 rounded-full" data-testid="dashboard-bcv-rate">
          <span>Tasa BCV actual:</span>
          <strong className="text-foreground">Bs. {dashboard.bcvRate.toFixed(2)}</strong>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ventas de Hoy</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="dashboard-today-sales-usd">
              ${dashboard.todaySalesUsd.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground" data-testid="dashboard-today-sales-bs">
              Bs. {dashboard.todaySalesBs.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor del Inventario</CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="dashboard-total-stock-usd">
              ${dashboard.totalStockValueUsd.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground" data-testid="dashboard-total-stock-bs">
              Bs. {dashboard.totalStockValueBs.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Productos</CardTitle>
            <Package className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="dashboard-total-products">
              {dashboard.totalProducts}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Alertas de Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive" data-testid="dashboard-low-stock">
              {dashboard.lowStockProducts}
            </div>
            <p className="text-xs text-muted-foreground">
              Productos por agotarse
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Productos Más Vendidos</CardTitle>
          </CardHeader>
          <CardContent>
            {dashboard.topProducts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No hay ventas registradas aún
              </div>
            ) : (
              <div className="space-y-4">
                {dashboard.topProducts.map((item, index) => (
                  <div key={index} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0" data-testid={`dashboard-top-product-${index}`}>
                    <div>
                      <p className="font-medium text-sm">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">{item.totalSold} vendidos</p>
                    </div>
                    <div className="font-bold text-sm">
                      ${item.totalUsd.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ventas Históricas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center bg-muted/50 p-4 rounded-lg">
                <span className="font-medium text-sm">Total Histórico (USD)</span>
                <span className="font-bold text-lg text-primary" data-testid="dashboard-all-time-sales-usd">
                  ${dashboard.totalSalesUsd.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center bg-muted/50 p-4 rounded-lg">
                <span className="font-medium text-sm">Total Histórico (Bs)</span>
                <span className="font-bold text-lg" data-testid="dashboard-all-time-sales-bs">
                  Bs. {dashboard.totalSalesBs.toFixed(2)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
