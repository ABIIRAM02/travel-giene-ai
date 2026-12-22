import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../dialog";

const InfoModal = ({
  open,
  onOpenChange,
  title,
  description,
}: {
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  description: string;
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <section className="w-full flex gap-3">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="whitespace-nowrap text-sm font-medium cursor-pointer transition-colors outline-none bg-secondary-foreground/90 text-secondary shadow-sm h-9 px-4 py-2 mt-2 sm:mt-0 rounded-lg w-full"
              >
                Okay
              </button>
          </section>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default InfoModal;
