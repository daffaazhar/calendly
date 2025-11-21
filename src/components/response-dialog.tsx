import Link from "next/link";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";

export type ResponseDialogProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  type: "success" | "error";
  title: string;
  message: string;
  onClose?: () => void;
  to?: string;
};

export default function ResponseDialog(props: ResponseDialogProps) {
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
            <div
              className={`size-16 rounded-full flex justify-center items-center ${
                props.type === "success" ? "bg-green-600" : "bg-destructive"
              }`}
            >
              {props.type === "success" ? (
                <Check size={36} className="text-white" />
              ) : (
                <X size={36} className="text-white" />
              )}
            </div>
            <span className="text-dark-grey-100 text-lg font-semibold mt-4">
              {props.title}
            </span>
            <span className="text-light-grey-700 text-sm mt-1 text-center">
              {props.message}
            </span>
          </div>
        </DialogHeader>
        <DialogFooter className="flex justify-self-center gap-x-3">
          <DialogClose asChild>
            {props.to ? (
              <Button asChild variant="primary">
                <Link href={props.to}>Okay</Link>
              </Button>
            ) : (
              <Button variant="primary">
                {props.type === "success" ? "Okay" : "Try again"}
              </Button>
            )}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
