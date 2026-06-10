import { useRef, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Bold, Italic, Link, Eye, EyeOff } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';

// Wraps the selected text in `prefix` and `suffix`. If nothing is selected,
// inserts placeholder text instead.
function wrapSelection(textarea, prefix, suffix, placeholder = 'text') {
  const { selectionStart: start, selectionEnd: end, value } = textarea;
  const selected = value.slice(start, end) || placeholder;
  const newValue = value.slice(0, start) + prefix + selected + suffix + value.slice(end);
  const newCursor = start + prefix.length + selected.length + suffix.length;
  return { newValue, newCursor };
}

export default function RichTextArea({
  value,
  onChange,
  placeholder = 'Write your content here… You can use **bold**, *italic*, and [links](url).',
  className,
  minHeight = 'min-h-[200px]',
}) {
  const ref = useRef(null);
  const [showPreview, setShowPreview] = useState(false);
  const [linkDialog, setLinkDialog] = useState(false);
  const [linkForm, setLinkForm] = useState({ text: '', url: '' });

  const apply = (prefix, suffix, placeholder) => {
    const el = ref.current?.querySelector('textarea');
    if (!el) return;
    const { newValue, newCursor } = wrapSelection(el, prefix, suffix, placeholder);
    onChange(newValue);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(newCursor, newCursor);
    }, 0);
  };

  const openLinkDialog = () => {
    const el = ref.current?.querySelector('textarea');
    const selected = el ? el.value.slice(el.selectionStart, el.selectionEnd) : '';
    setLinkForm({ text: selected || '', url: '' });
    setLinkDialog(true);
  };

  const insertLink = () => {
    const el = ref.current?.querySelector('textarea');
    if (!el) return;
    const text = linkForm.text || linkForm.url;
    const md = `[${text}](${linkForm.url})`;
    const { selectionStart, selectionEnd, value: v } = el;
    const newValue = v.slice(0, selectionStart) + md + v.slice(selectionEnd);
    onChange(newValue);
    setLinkDialog(false);
    setLinkForm({ text: '', url: '' });
    setTimeout(() => {
      el.focus();
      const pos = selectionStart + md.length;
      el.setSelectionRange(pos, pos);
    }, 0);
  };

  return (
    <div className="space-y-1" ref={ref}>
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-1.5 border border-border rounded-t-md bg-secondary/50">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          title="Bold (Ctrl+B)"
          onClick={() => apply('**', '**', 'bold text')}
        >
          <Bold className="w-3.5 h-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          title="Italic (Ctrl+I)"
          onClick={() => apply('*', '*', 'italic text')}
        >
          <Italic className="w-3.5 h-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          title="Insert link"
          onClick={openLinkDialog}
        >
          <Link className="w-3.5 h-3.5" />
        </Button>
        <div className="flex-1" />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs gap-1"
          onClick={() => setShowPreview((p) => !p)}
        >
          {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showPreview ? 'Edit' : 'Preview'}
        </Button>
      </div>

      {showPreview ? (
        <div className={cn(
          'prose prose-sm dark:prose-invert max-w-none p-3 border border-t-0 border-border rounded-b-md bg-background overflow-auto',
          minHeight,
        )}>
          {value ? <ReactMarkdown>{value}</ReactMarkdown> : (
            <p className="text-muted-foreground italic">Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn('resize-y rounded-t-none border-t-0', minHeight, className)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'b') { e.preventDefault(); apply('**', '**', 'bold text'); }
            if ((e.ctrlKey || e.metaKey) && e.key === 'i') { e.preventDefault(); apply('*', '*', 'italic text'); }
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); openLinkDialog(); }
          }}
        />
      )}

      {/* Link dialog */}
      <Dialog open={linkDialog} onOpenChange={setLinkDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Insert link</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Link text</Label>
              <Input
                value={linkForm.text}
                onChange={(e) => setLinkForm((f) => ({ ...f, text: e.target.value }))}
                placeholder="Click here"
                autoFocus
              />
            </div>
            <div className="space-y-1">
              <Label>URL</Label>
              <Input
                value={linkForm.url}
                onChange={(e) => setLinkForm((f) => ({ ...f, url: e.target.value }))}
                placeholder="https://example.com"
                onKeyDown={(e) => e.key === 'Enter' && insertLink()}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setLinkDialog(false)}>Cancel</Button>
              <Button size="sm" onClick={insertLink} disabled={!linkForm.url}>Insert</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
