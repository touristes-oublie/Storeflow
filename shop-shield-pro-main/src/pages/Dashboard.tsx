import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag, Package, BarChart3, Users, LogOut, UserCircle, Box } from "lucide-react";
import { toast } from "sonner";
import { CreateOrderDialog } from "@/components/CreateOrderDialog";
import { AddCustomerDialog } from "@/components/AddCustomerDialog";
import { ReportsDialog } from "@/components/ReportsDialog";

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [createOrderOpen, setCreateOrderOpen] = useState(false);
  const [addCustomerOpen, setAddCustomerOpen] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(false);
  const [stats, setStats] = useState({
    totalOrders: 0,
    revenue: 0,
    customers: 0,
    pending: 0,
  });

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (!session) {
        navigate("/auth");
      } else {
        fetchStats();
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) {
        navigate("/auth");
      } else {
        fetchStats();
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchStats = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [ordersData, customersData] = await Promise.all([
        supabase.from("orders").select("total_amount, status").eq("user_id", user.id),
        supabase.from("customers").select("id", { count: "exact" }).eq("user_id", user.id),
      ]);

      const orders = ordersData.data || [];
      const totalOrders = orders.length;
      const revenue = orders.reduce((sum, order) => sum + parseFloat(String(order.total_amount || 0)), 0);
      const pending = orders.filter(order => order.status === "pending").length;

      setStats({
        totalOrders,
        revenue,
        customers: customersData.count || 0,
        pending,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              StoreFlow
            </h1>
          </div>
          <Button variant="ghost" onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h2 className="text-3xl font-bold mb-2">
            Welcome back, {user?.user_metadata?.name || "User"}!
          </h2>
          <p className="text-muted-foreground">
            Here's an overview of your store performance
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-border hover:border-primary/50 transition-all animate-scale-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <Package className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalOrders}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card className="border-border hover:border-primary/50 transition-all animate-scale-in" style={{ animationDelay: "0.1s" }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue</CardTitle>
              <BarChart3 className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.revenue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card className="border-border hover:border-primary/50 transition-all animate-scale-in" style={{ animationDelay: "0.2s" }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Customers</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.customers}</div>
              <p className="text-xs text-muted-foreground">Total customers</p>
            </CardContent>
          </Card>

          <Card className="border-border hover:border-primary/50 transition-all animate-scale-in" style={{ animationDelay: "0.3s" }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Package className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pending}</div>
              <p className="text-xs text-muted-foreground">Awaiting processing</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-border hover:border-primary/50 transition-all cursor-pointer" onClick={() => navigate("/orders")}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Package className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle>Manage Orders</CardTitle>
                  <CardDescription>إدارة الطلبات - View & track orders</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card className="border-border hover:border-primary/50 transition-all cursor-pointer" onClick={() => navigate("/customers")}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <UserCircle className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle>Manage Customers</CardTitle>
                  <CardDescription>إدارة العملاء - View, edit & delete</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card className="border-border hover:border-primary/50 transition-all cursor-pointer" onClick={() => navigate("/products")}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Box className="h-8 w-8 text-accent" />
                <div>
                  <CardTitle>Manage Products</CardTitle>
                  <CardDescription>إدارة المنتجات - Add clothes, accessories & more</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>

        <Card className="border-border">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks to manage your store</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="h-20 border-primary/50 hover:bg-primary/10"
              onClick={() => setCreateOrderOpen(true)}
            >
              <Package className="mr-2 h-5 w-5" />
              Create Order
            </Button>
            <Button 
              variant="outline" 
              className="h-20 border-primary/50 hover:bg-primary/10"
              onClick={() => setAddCustomerOpen(true)}
            >
              <Users className="mr-2 h-5 w-5" />
              Add Customer
            </Button>
            <Button 
              variant="outline" 
              className="h-20 border-primary/50 hover:bg-primary/10"
              onClick={() => setReportsOpen(true)}
            >
              <BarChart3 className="mr-2 h-5 w-5" />
              View Reports
            </Button>
          </CardContent>
        </Card>
      </main>

      <CreateOrderDialog 
        open={createOrderOpen} 
        onOpenChange={setCreateOrderOpen}
        onOrderCreated={fetchStats}
      />
      <AddCustomerDialog 
        open={addCustomerOpen} 
        onOpenChange={setAddCustomerOpen}
        onCustomerAdded={fetchStats}
      />
      <ReportsDialog 
        open={reportsOpen} 
        onOpenChange={setReportsOpen}
      />
    </div>
  );
};

export default Dashboard;
