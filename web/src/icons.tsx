const Icon = ({ d }: { d: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const BackIcon = () => <Icon d="M19 12H5M11 6l-6 6 6 6" />;
export const PauseIcon = () => <Icon d="M9 5v14M15 5v14" />;
export const PlayIcon = () => <Icon d="M7 5l12 7-12 7z" />;
export const EditIcon = () => <Icon d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />;
export const TrashIcon = () => <Icon d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />;
