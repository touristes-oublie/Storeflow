import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { BarChart3, DollarSign, Package, TrendingDown } from "lucide-react";
import { toast } from "sonner";

interface ReportsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ReportsDialog = ({ open, onOpenChange }: ReportsDialogProps) => {
  const [analytics, setAnalytics] = useState({
    ordersCount: 0,
    revenue: 0,
    returns: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchAnalytics();
    }
  }, [open]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Get current month start
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      // Fetch orders for current month
      const { data: orders, error } = await supabase
        .from("orders")
        .select("total_amount, status")
        .eq("user_id", user.id)
        .gte("created_at", monthStart.toISOString());

      if (error) throw error;

      const ordersCount = orders?.length || 0;
      const revenue = orders?.reduce((sum, order) => sum + parseFloat(String(order.total_amount || 0)), 0) || 0;
      const returns = orders?.filter(order => order.status === "returned").length || 0;

      setAnalytics({
        ordersCount,
        revenue,
        returns,
      });
    } catch (error: any) {
      toast.error("Failed to load analytics");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Monthly Reports</DialogTitle>
          <DialogDescription>تقارير شهرية - Current Month Analytics</DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <BarChart3 className="h-8 w-8 animate-pulse text-primary" />
            <p className="ml-2 text-muted-foreground">Loading analytics...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-primary/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <Package className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.ordersCount}</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card className="border-accent/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${analytics.revenue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">Total earnings</p>
              </CardContent>
            </Card>

            <Card className="border-destructive/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Returns</CardTitle>
                <TrendingDown className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.returns}</div>
                <p className="text-xs text-muted-foreground">Returned orders</p>
              </CardContent>
            </Card>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
