import { ProcessingSteps } from "@/registry/miz/ui/processing-steps"

export default function ProcessingStepsExample() {
  return (
    <ProcessingSteps
      className="w-full max-w-sm"
      title="Confirming your top up"
      description="This takes a few seconds. Please don't close the app."
      steps={[
        { label: "Code checked", status: "done" },
        { label: "Charging your card", status: "active" },
        { label: "Adding money to your wallet", status: "pending" },
      ]}
    />
  )
}
