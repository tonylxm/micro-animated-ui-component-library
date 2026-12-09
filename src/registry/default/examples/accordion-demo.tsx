import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/registry/default/ui/accordion"

const faqs = [
  { q: "How long does a project take?", a: "Most sites take four to six weeks from the first call to launch." },
  { q: "Can I edit the site myself?", a: "Yes. Pages and posts live in plain files or a simple editor, whichever suits you." },
  { q: "What happens after launch?", a: "A month of fixes is included. After that, support is by the hour." },
]

export default function AccordionDemo() {
  return (
    <Accordion className="w-full max-w-sm">
      {faqs.map(({ q, a }) => (
        <AccordionItem key={q}>
          <AccordionTrigger>{q}</AccordionTrigger>
          <AccordionPanel className="text-muted-foreground">{a}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
