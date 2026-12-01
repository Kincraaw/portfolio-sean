"use client";

import { useId } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

function Row({
  id,
  label,
  disabled,
  className,
  children,
}: {
  id: string;
  label: string;
  disabled?: boolean;
  className: string;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id, disabled });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex items-start gap-2 ${className} ${isDragging ? "relative z-30 bg-card opacity-90 shadow-2xl" : ""}`}
    >
      {/* Seule la poignée fait glisser : le texte reste sélectionnable. */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        disabled={disabled}
        aria-label={`Déplacer ${label}`}
        title="Glisser pour déplacer (clavier : Espace, flèches, puis Espace)"
        className="mt-1 shrink-0 cursor-grab touch-none rounded p-1 text-subtle hover:text-accent active:cursor-grabbing disabled:cursor-default disabled:opacity-40"
      >
        <GripVertical size={18} aria-hidden="true" />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}

export default function SortableList<T extends { id: string }>({
  items,
  onReorder,
  labelOf,
  children,
  disabled,
  itemClassName = "rounded-xl border border-line p-3",
}: {
  items: T[];
  onReorder: (items: T[]) => void;
  labelOf: (item: T) => string;
  children: (item: T, index: number) => React.ReactNode;
  disabled?: boolean;
  itemClassName?: string;
}) {
  const id = useId();
  const sensors = useSensors(
    // Quelques pixels de marge : un simple clic ne déclenche pas de déplacement.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        const from = items.findIndex((item) => item.id === active.id);
        const to = items.findIndex((item) => item.id === over.id);
        onReorder(arrayMove(items, from, to));
      }}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ul className="mt-3 space-y-3">
          {items.map((item, index) => (
            <Row key={item.id} id={item.id} label={labelOf(item)} disabled={disabled} className={itemClassName}>
              {children(item, index)}
            </Row>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
