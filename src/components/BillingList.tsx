type Billing = {
  id: string;
  tableId: string;
  tableName: string;
  customerName: string;
  checkIn: string;
  checkOut: string;
  duration: number;
  amount: number;
};

type BillingListProps = {
  billings: Billing[];
};

export default function BillingList({ billings }: BillingListProps) {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-3">Billing History</h3>
      {billings.length === 0 ? (
        <p className="text-gray-500">No billing records yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border-b text-left">Table</th>
                <th className="py-2 px-4 border-b text-left">Customer</th>
                <th className="py-2 px-4 border-b text-left">Duration (hrs)</th>
                <th className="py-2 px-4 border-b text-left">Amount (₹)</th>
                <th className="py-2 px-4 border-b text-left">Check In</th>
                <th className="py-2 px-4 border-b text-left">Check Out</th>
              </tr>
            </thead>
            <tbody>
              {billings.map((billing) => (
                <tr key={billing.id} className="hover:bg-gray-50">
                  <td className="py-2 px-4 border-b">Table {billing.tableName}</td>
                  <td className="py-2 px-4 border-b">{billing.customerName}</td>
                  <td className="py-2 px-4 border-b">{billing.duration.toFixed(2)}</td>
                  <td className="py-2 px-4 border-b font-semibold">₹{billing.amount.toFixed(2)}</td>
                  <td className="py-2 px-4 border-b">
                    {new Date(billing.checkIn).toLocaleString()}
                  </td>
                  <td className="py-2 px-4 border-b">
                    {new Date(billing.checkOut).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}