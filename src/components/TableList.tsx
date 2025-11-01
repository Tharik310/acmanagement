type Table = {
  id: string;
  tableNumber: string;
  capacity: number;
  hourlyRate: number;
  supplier: string;
  status: "available" | "occupied";
};

type TableListProps = {
  tables: Table[];
  onOccupyTable: (tableId: string) => void;
};

export default function TableList({ tables, onOccupyTable }: TableListProps) {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-3">Available Tables</h3>
      {tables.length === 0 ? (
        <p className="text-gray-500">No tables added yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((table) => (
            <div 
              key={table.id} 
              className={`border rounded-lg p-4 ${
                table.status === "occupied" 
                  ? "bg-red-100 border-red-300" 
                  : "bg-green-100 border-green-300"
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-lg">Table {table.tableNumber}</h4>
                  <p className="text-gray-600">Capacity: {table.capacity} people</p>
                  <p className="text-gray-600">Rate: ₹{table.hourlyRate}/hour/person</p>
                  <p className="text-gray-600">Supplier: {table.supplier}</p>
                </div>
                <span 
                  className={`px-2 py-1 rounded text-xs font-semibold ${
                    table.status === "occupied" 
                      ? "bg-red-500 text-white" 
                      : "bg-green-500 text-white"
                  }`}
                >
                  {table.status.toUpperCase()}
                </span>
              </div>
              
              {table.status === "available" && (
                <button
                  onClick={() => onOccupyTable(table.id)}
                  className="mt-3 w-full px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Occupy Table
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}