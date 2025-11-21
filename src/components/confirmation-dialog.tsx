import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { InfoCircle } from "iconsax-reactjs";

export interface ConfirmationDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onClose?: () => void;
  action: string;
  onAction: () => void;
}

export default function ConfirmationDialog(props: ConfirmationDialogProps) {
  if (!props.open) return null;

  return (
    <Dialog
      open={props.open}
      onOpenChange={(v) => {
        props.onOpenChange(v);
        if (!v) {
          props.onClose?.();
        }
      }}
    >
      <DialogTitle />
      <DialogContent className="max-w-[440px]!">
        <DialogHeader className="my-8">
          <div className="flex flex-col items-center">
            <InfoCircle className="size-18 text-orange-500" />
            <span className="text-dark-grey-100 text-lg font-semibold mt-4">
              Do you want to {props.action.toLowerCase()} this booking?
            </span>
            <span className="text-light-grey-700 text-sm mt-1 text-center">
              Are you sure you want to {props.action.toLowerCase()} this
              booking?
            </span>
          </div>
        </DialogHeader>
        <DialogFooter className="flex justify-self-center gap-x-3">
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button variant="primary" onClick={props.onAction}>
            Yes, I'm sure
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
