import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@centop/ui";
import { ChevronDown, ChevronUp, Copy, MoreHorizontal, ShieldCheck, Trash2 } from "lucide-react";

export function RowMenu({
  label,
  disableUp,
  disableDown,
  disableRemove,
  onUnlockRule,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onRemove,
}: {
  label: string;
  disableUp: boolean;
  disableDown: boolean;
  disableRemove: boolean;
  onUnlockRule: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label={`More actions for ${label}`} title="More actions">
          <MoreHorizontal size={16} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onUnlockRule}>
          <ShieldCheck size={15} /> Unlock rule
        </DropdownMenuItem>
        <DropdownMenuItem disabled={disableUp} onSelect={onMoveUp}>
          <ChevronUp size={15} /> Move up
        </DropdownMenuItem>
        <DropdownMenuItem disabled={disableDown} onSelect={onMoveDown}>
          <ChevronDown size={15} /> Move down
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onDuplicate}>
          <Copy size={15} /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={disableRemove}
          onSelect={onRemove}
          className="text-destructive focus:text-destructive"
        >
          <Trash2 size={15} /> Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
