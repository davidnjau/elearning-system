import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@centop/ui";
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GripVertical,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  createDefaultLesson,
  createDefaultModule,
  moveItem,
  totalDurationMinutes,
  totalLessonCount,
  type BuilderModule,
} from "../builder-state.js";

export interface TreeSelection {
  moduleId: string;
  lessonId?: string;
}

function InlineRenameInput({
  value,
  placeholder,
  onCommit,
  onDone,
}: {
  value: string;
  placeholder: string;
  onCommit: (value: string) => void;
  onDone: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <input
      ref={inputRef}
      className="tree-rename-input"
      value={value}
      placeholder={placeholder}
      onChange={(event) => {
        onCommit(event.target.value);
      }}
      onBlur={onDone}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
      }}
      onClick={(event) => {
        event.stopPropagation();
      }}
    />
  );
}

export function CurriculumTree({
  modules,
  selected,
  onSelect,
  onChange,
}: {
  modules: BuilderModule[];
  selected: TreeSelection | null;
  onSelect: (selection: TreeSelection) => void;
  onChange: (modules: BuilderModule[]) => void;
}) {
  const [collapsedModuleIds, setCollapsedModuleIds] = useState<Set<string>>(new Set());
  const [renamingModuleId, setRenamingModuleId] = useState<string | null>(null);
  const [renamingLessonId, setRenamingLessonId] = useState<string | null>(null);

  function toggleCollapsed(moduleId: string) {
    setCollapsedModuleIds((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  }

  function updateModule(index: number, next: BuilderModule) {
    onChange(modules.map((item, i) => (i === index ? next : item)));
  }

  function addLesson(moduleIndex: number) {
    const courseModule = modules[moduleIndex];
    if (!courseModule) return;
    const lesson = createDefaultLesson();
    updateModule(moduleIndex, { ...courseModule, lessons: [...courseModule.lessons, lesson] });
    if (lesson.id) {
      onSelect({ moduleId: courseModule.id ?? "", lessonId: lesson.id });
      setRenamingLessonId(lesson.id);
    }
  }

  function addModule() {
    const courseModule = createDefaultModule();
    onChange([...modules, courseModule]);
    if (courseModule.id) {
      onSelect({ moduleId: courseModule.id });
      setRenamingModuleId(courseModule.id);
    }
  }

  return (
    <aside className="curriculum-tree" aria-label="Course curriculum">
      <div className="curriculum-tree-heading">
        <span className="eyebrow">Course curriculum</span>
        <span className="feature-note">
          {modules.length} module{modules.length === 1 ? "" : "s"}
        </span>
      </div>

      {modules.map((courseModule, moduleIndex) => {
        const moduleId = courseModule.id ?? String(moduleIndex);
        const collapsed = collapsedModuleIds.has(moduleId);
        const moduleLabel = courseModule.title.trim() || `Module ${String(moduleIndex + 1)}`;
        const isModuleSelected = selected?.moduleId === moduleId && !selected.lessonId;

        return (
          <div className="tree-module" key={moduleId}>
            <div className={isModuleSelected ? "tree-module-row is-selected" : "tree-module-row"}>
              <div className="tree-module-row-top">
                <GripVertical size={14} className="tree-drag-handle" aria-hidden="true" />
                {renamingModuleId === moduleId ? (
                  <InlineRenameInput
                    value={courseModule.title}
                    placeholder={`Module ${String(moduleIndex + 1)}`}
                    onCommit={(title) => {
                      updateModule(moduleIndex, { ...courseModule, title });
                    }}
                    onDone={() => {
                      setRenamingModuleId(null);
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    className="tree-row-select"
                    aria-pressed={isModuleSelected}
                    onClick={() => {
                      onSelect({ moduleId });
                    }}
                  >
                    <strong>{moduleLabel}</strong>
                  </button>
                )}
                <div className="tree-row-controls">
                  <button
                    type="button"
                    aria-label={collapsed ? `Expand ${moduleLabel}` : `Collapse ${moduleLabel}`}
                    title={collapsed ? "Expand" : "Collapse"}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleCollapsed(moduleId);
                    }}
                  >
                    {collapsed ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label={`More actions for ${moduleLabel}`}
                        title="More actions"
                        onClick={(event) => {
                          event.stopPropagation();
                        }}
                      >
                        <MoreHorizontal size={14} />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onSelect={() => {
                          setRenamingModuleId(moduleId);
                        }}
                      >
                        <Pencil size={14} /> Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={moduleIndex === 0}
                        onSelect={() => {
                          onChange(moveItem(modules, moduleIndex, moduleIndex - 1));
                        }}
                      >
                        <ChevronUp size={14} /> Move up
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={moduleIndex === modules.length - 1}
                        onSelect={() => {
                          onChange(moveItem(modules, moduleIndex, moduleIndex + 1));
                        }}
                      >
                        <ChevronDown size={14} /> Move down
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        disabled={modules.length === 1}
                        className="text-destructive focus:text-destructive"
                        onSelect={() => {
                          onChange(modules.filter((_, i) => i !== moduleIndex));
                        }}
                      >
                        <Trash2 size={14} /> Delete module
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <span className="tree-module-meta">
                {totalLessonCount([courseModule])} lesson
                {totalLessonCount([courseModule]) === 1 ? "" : "s"} ·{" "}
                {totalDurationMinutes([courseModule])} min
              </span>
            </div>

            {!collapsed && (
              <div className="tree-lesson-list">
                {courseModule.lessons.map((lesson, lessonIndex) => {
                  const lessonId = lesson.id ?? String(lessonIndex);
                  const lessonLabel = lesson.title.trim() || `Lesson ${String(lessonIndex + 1)}`;
                  const isSelected =
                    selected?.moduleId === moduleId && selected.lessonId === lessonId;

                  return (
                    <div
                      className={isSelected ? "tree-lesson-row is-selected" : "tree-lesson-row"}
                      key={lessonId}
                    >
                      <GripVertical size={13} className="tree-drag-handle" aria-hidden="true" />
                      {renamingLessonId === lessonId ? (
                        <InlineRenameInput
                          value={lesson.title}
                          placeholder={`Lesson ${String(lessonIndex + 1)}`}
                          onCommit={(title) => {
                            updateModule(moduleIndex, {
                              ...courseModule,
                              lessons: courseModule.lessons.map((item, i) =>
                                i === lessonIndex ? { ...item, title } : item,
                              ),
                            });
                          }}
                          onDone={() => {
                            setRenamingLessonId(null);
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          className="tree-row-select"
                          aria-pressed={isSelected}
                          onClick={() => {
                            onSelect({ moduleId, lessonId });
                          }}
                        >
                          <span className="tree-lesson-number">
                            {moduleIndex + 1}.{lessonIndex + 1}
                          </span>
                          <span className="tree-lesson-title">{lessonLabel}</span>
                        </button>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={`More actions for ${lessonLabel}`}
                            title="More actions"
                            onClick={(event) => {
                              event.stopPropagation();
                            }}
                          >
                            <MoreHorizontal size={14} />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onSelect={() => {
                              setRenamingLessonId(lessonId);
                            }}
                          >
                            <Pencil size={14} /> Rename lesson
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={lessonIndex === 0}
                            onSelect={() => {
                              updateModule(moduleIndex, {
                                ...courseModule,
                                lessons: moveItem(
                                  courseModule.lessons,
                                  lessonIndex,
                                  lessonIndex - 1,
                                ),
                              });
                            }}
                          >
                            <ChevronUp size={14} /> Move up
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={lessonIndex === courseModule.lessons.length - 1}
                            onSelect={() => {
                              updateModule(moduleIndex, {
                                ...courseModule,
                                lessons: moveItem(
                                  courseModule.lessons,
                                  lessonIndex,
                                  lessonIndex + 1,
                                ),
                              });
                            }}
                          >
                            <ChevronDown size={14} /> Move down
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            disabled={courseModule.lessons.length === 1}
                            className="text-destructive focus:text-destructive"
                            onSelect={() => {
                              updateModule(moduleIndex, {
                                ...courseModule,
                                lessons: courseModule.lessons.filter((_, i) => i !== lessonIndex),
                              });
                            }}
                          >
                            <Trash2 size={14} /> Delete lesson
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  );
                })}
                <button
                  type="button"
                  className="tree-add-lesson"
                  onClick={() => {
                    addLesson(moduleIndex);
                  }}
                >
                  <Plus size={14} /> Add lesson
                </button>
              </div>
            )}
          </div>
        );
      })}

      <button type="button" className="tree-add-module" onClick={addModule}>
        <Plus size={16} /> Add Module
      </button>
    </aside>
  );
}
