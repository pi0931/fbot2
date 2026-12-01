import { useEffect, useRef, useState } from 'react';
import { Pencil } from 'lucide-react';

interface EditableTextProps {
  value: string;
  onChange: (nextValue: string) => void;
  editMode: boolean;
  multiline?: boolean;
  className?: string;
  inputClassName?: string;
  placeholder?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  darkSurface?: boolean;
}

export function EditableText({
  value,
  onChange,
  editMode,
  multiline = false,
  className = '',
  inputClassName = '',
  placeholder = '내용을 입력하세요',
  as: Tag = 'span',
  darkSurface = true,
}: EditableTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (!editMode) {
      setIsEditing(false);
    }
  }, [editMode]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const commit = () => {
    setIsEditing(false);
    const trimmed = draft;
    if (trimmed !== value) {
      onChange(trimmed);
    }
  };

  if (editMode && isEditing) {
    const baseInputStyle = darkSurface
      ? 'bg-black/80 text-white border-[#D9F93D] placeholder:text-zinc-500'
      : 'bg-white text-[#0A0A0C] border-black placeholder:text-zinc-400';

    if (multiline) {
      return (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Escape') {
              setDraft(value);
              setIsEditing(false);
            }
          }}
          rows={3}
          placeholder={placeholder}
          className={`w-full border-2 px-2.5 py-1.5 text-sm leading-relaxed focus:outline-none ${baseInputStyle} ${inputClassName}`}
        />
      );
    }

    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') {
            commit();
          } else if (e.key === 'Escape') {
            setDraft(value);
            setIsEditing(false);
          }
        }}
        placeholder={placeholder}
        className={`w-full min-w-[80px] border-2 px-2 py-0.5 focus:outline-none ${baseInputStyle} ${inputClassName}`}
      />
    );
  }

  if (editMode) {
    return (
      <Tag
        onClick={(e) => {
          e.stopPropagation();
          setIsEditing(true);
        }}
        title="클릭해서 텍스트 수정"
        className={`group/edit relative inline-flex items-center gap-1.5 cursor-text border border-dashed px-1 -mx-1 transition-colors ${
          darkSurface
            ? 'border-[#D9F93D]/60 hover:border-[#D9F93D] hover:bg-[#D9F93D]/10'
            : 'border-black/45 hover:border-black hover:bg-black/5'
        } ${className}`}
      >
        <span>{value || placeholder}</span>
        <Pencil
          className={`h-3 w-3 shrink-0 opacity-70 group-hover/edit:opacity-100 ${
            darkSurface ? 'text-[#D9F93D]' : 'text-current'
          }`}
          aria-hidden="true"
        />
      </Tag>
    );
  }

  return <Tag className={className}>{value}</Tag>;
}
