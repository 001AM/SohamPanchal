import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Home,
  User,
  FolderOpen,
  PenLine,
  Camera,
  Compass,
  Radio,
  Mail,
  Moon,
  Sun,
  Copy,
  FileText,
} from "lucide-react";
import { posts } from "@/data/posts";

const pages = [
  { label: "Home", path: "/", icon: Home, hint: "Overview" },
  { label: "About", path: "/about", icon: User, hint: "The whole person" },
  { label: "Work", path: "/projects", icon: FolderOpen, hint: "Selected systems" },
  { label: "Writing", path: "/writing", icon: PenLine, hint: "Essays & notes" },
  { label: "Photography", path: "/photography", icon: Camera, hint: "Visual notebook" },
  { label: "Explore", path: "/explore", icon: Compass, hint: "Treks & Mumbai" },
  { label: "Now", path: "/now", icon: Radio, hint: "Current focus" },
  { label: "Contact", path: "/contact", icon: Mail, hint: "Get in touch" },
];

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CommandPalette = ({ open, onOpenChange }: CommandPaletteProps) => {
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  const go = (path: string) => {
    navigate(path);
    onOpenChange(false);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("sohampanchal1469@gmail.com");
      toast.success("Email copied to clipboard");
    } catch {
      toast.error("Could not copy email");
    }
    onOpenChange(false);
  };

  const toggleTheme = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    setTheme(next);
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Jump to a page, essay, or action..." />
      <CommandList>
        <CommandEmpty>No matching page or note found.</CommandEmpty>
        <CommandGroup heading="Pages">
          {pages.map((cmd) => (
            <CommandItem key={cmd.path} onSelect={() => go(cmd.path)} className="flex items-center justify-between">
              <span className="flex items-center">
                <cmd.icon className="mr-2.5 h-4 w-4 text-primary" />
                {cmd.label}
              </span>
              <span className="text-xs text-muted-foreground">{cmd.hint}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Recent Writing">
          {posts.slice(0, 4).map((post) => (
            <CommandItem key={post.slug} onSelect={() => go(`/writing/${post.slug}`)}>
              <FileText className="mr-2.5 h-4 w-4 text-muted-foreground" />
              <span className="truncate">{post.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Quick Actions">
          <CommandItem onSelect={toggleTheme}>
            {resolvedTheme === "dark" ? (
              <Sun className="mr-2.5 h-4 w-4 text-primary" />
            ) : (
              <Moon className="mr-2.5 h-4 w-4 text-primary" />
            )}
            Switch to {resolvedTheme === "dark" ? "light" : "dark"} mode
          </CommandItem>
          <CommandItem onSelect={copyEmail}>
            <Copy className="mr-2.5 h-4 w-4 text-muted-foreground" />
            Copy email address
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

export default CommandPalette;
