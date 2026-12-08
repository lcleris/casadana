import { useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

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
  // Callers clear what the dialog is about the moment it closes, but the popup
  // fades out for another 150ms: keep showing the last open content until then.
  const [shown, setShown] = useState({ question, body, confirmLabel })
  if (
    open &&
    (shown.question !== question || shown.body !== body || shown.confirmLabel !== confirmLabel)
  ) {
    setShown({ question, body, confirmLabel })
  }

  const handleConfirm = () => {
    onConfirm()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className={shown.body === undefined ? undefined : "mb-2"}>
          {shown.question}
        </DialogTitle>
        {shown.body !== undefined && <DialogDescription>{shown.body}</DialogDescription>}
        <div className="mt-2 flex justify-end gap-2.5">
          <DialogClose
            className={cn(buttonVariants({ variant: "outline" }), "max-md:h-11 max-md:px-4")}
          >
            Annuler
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            className="max-md:h-11 max-md:px-4"
            onClick={handleConfirm}
          >
            {shown.confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
