import { Menu, MenuLink, MenuPopup, MenuTrigger } from "@/registry/default/ui/menu"

const links = [
  { href: "#work", label: "Work", current: true },
  { href: "#services", label: "Services" },
  { href: "#contact", label: "Contact" },
]

export default function MenuDemo() {
  return (
    <div className="flex w-full max-w-sm items-center justify-between rounded-full border py-1 pr-1 pl-4">
      <span className="font-mono text-sm font-medium tracking-[0.2em]">STUDIO</span>
      <Menu>
        <MenuTrigger />
        <MenuPopup>
          {links.map(({ href, label, current }) => (
            <MenuLink key={href} href={href} aria-current={current ? "page" : undefined}>
              {label}
            </MenuLink>
          ))}
        </MenuPopup>
      </Menu>
    </div>
  )
}
