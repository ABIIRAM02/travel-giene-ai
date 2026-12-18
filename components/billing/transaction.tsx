import { TransactionsTable } from "./transaction-table";


export const Transaction = () => {

  return (
    <section className="mt-5 flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl ">Billing History</h2>
        <p className="text-muted-foreground">
          Recent plan, credit, and itinerary activity.
        </p>
      </div>

      <TransactionsTable />
    </section>
  );
};
