import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

const BillingModal = ({
  selectedInfo,
  setSelectedInfo,
  handleOnconfirm,
}: any) => {
  if (!Boolean(selectedInfo)) return;

  const { title, description, action, actionText } = selectedInfo;

  const isDownGrade = ["Cancel", "Schedule"].includes(actionText.split(" ")[0]);

  return (
    <Dialog
      open={Boolean(selectedInfo)}
      onOpenChange={(isOpen) => {
        if (!isOpen) setSelectedInfo(null);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <section className="w-full flex gap-3">
            <button
              onClick={() => setSelectedInfo(null)}
              className="whitespace-nowrap text-sm font-medium cursor-pointer transition-colors border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 mt-2 sm:mt-0 rounded-lg w-1/2"
            >
              Cancel
            </button>
            <button
              onClick={action ? () => handleOnconfirm(action) : handleOnconfirm}
              className={`text-sm font-medium cursor-pointer shadow h-9 px-4 py-2 rounded-lg  transition-colors w-1/2 ${isDownGrade ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : "bg-primary text-destructive-foreground hover:bg-primary/90"}`}
            >
              {actionText}
            </button>
          </section>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BillingModal;
