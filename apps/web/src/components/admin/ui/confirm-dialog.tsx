import { Button, buttonVariants } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog"

interface ConfirmDialogProps {
  open: boolean
  question: string
  body?: string
  confirmLabel?: string
  onConfirm: () => void
  onOpenChange: (open: boolean) => void
}

export function ConfirmDialog({
  open,
  question,
  body,
  confirmLabel = "Confirmer",
  onConfirm,
  onOpenChange,
}: ConfirmDialogProps) {
  const handleConfirm = () => {
    onConfirm()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className={body === undefined ? undefined : "mb-2"}>{question}</DialogTitle>
        {body !== undefined && <p className="text-on-surface-variant text-admin mb-4">{body}</p>}
        <div className="mt-2 flex justify-end gap-2.5">
          <DialogClose className={buttonVariants({ variant: "outline" })}>Annuler</DialogClose>
          <Button type="button" variant="destructive" onClick={handleConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
