import { Toast, ToastRegion, ToastTitle, toast as queueToast } from "@ui-sdk/react/toast"

const TOAST_DURATION_MS = 5000

// One message at a time: a new toast replaces the one showing.
function toast(message: string) {
  queueToast.dismiss()
  return queueToast(message, { duration: TOAST_DURATION_MS })
}

function Toaster() {
  return (
    <ToastRegion side="bottom" align="end" className="fixed right-6 bottom-6">
      {() => (
        <Toast className="bg-inverse-surface text-inverse-on-surface shadow-editorial text-admin rounded-lg px-4 py-2.5 transition-[opacity,translate] duration-200 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0">
          <ToastTitle />
        </Toast>
      )}
    </ToastRegion>
  )
}

export { toast, Toaster }
