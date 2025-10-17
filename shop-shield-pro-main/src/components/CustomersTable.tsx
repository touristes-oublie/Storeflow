import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EditCustomerDialog } from "./EditCustomerDialog";

interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string | null;
  notes: string | null;
}

interface CustomersTableProps {
  customers: Customer[];
  onUpdate: () => void;
}

export const CustomersTable = ({ customers, onUpdate }: CustomersTableProps) => {
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete customer "${name}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from("customers")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast.success("Customer deleted successfully");
      onUpdate();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete customer");
      console.error(error);
    }
  };

  return (
    <>
      <div className="rounded-md border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Name / الاسم</TableHead>
              <TableHead>Phone / الهاتف</TableHead>
              <TableHead>Address / العنوان</TableHead>
              <TableHead>Notes / ملاحظات</TableHead>
              <TableHead className="text-right">Actions / الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  No customers found. Add your first customer!
                </TableCell>
              </TableRow>
            ) : (
              customers.map((customer) => (
                <TableRow key={customer.id} className="hover:bg-muted/30">
                  <TableCell className="font-medium">{customer.name}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell>{customer.address || "—"}</TableCell>
                  <TableCell>{customer.notes || "—"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingCustomer(customer)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(customer.id, customer.name)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {editingCustomer && (
        <EditCustomerDialog
          customer={editingCustomer}
          open={!!editingCustomer}
          onOpenChange={(open) => !open && setEditingCustomer(null)}
          onCustomerUpdated={onUpdate}
        />
      )}
    </>
  );
};
