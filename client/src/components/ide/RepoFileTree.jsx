import { useState, useMemo } from 'react';
import { Box, Typography, List, ListItemButton, Collapse } from '@mui/material';
import { Folder, FolderOpen, FileCode2, ChevronRight, ChevronDown } from 'lucide-react';
import { sortFileNodes } from '../../utils/fileTree';
import { FONT_MONO } from '../../theme/tokens';

function RepoFileTreeNode({ item, selectedPath, onSelect, dirtyPaths, depth = 0, tokens }) {
  const [open, setOpen] = useState(depth < 1);
  const children = useMemo(() => sortFileNodes(item.children), [item.children]);
  const hasChildren = children.length > 0;
  const isFolder = item.type === 'folder';
  const isSelected = !isFolder && item.path === selectedPath;
  const isDirty = !isFolder && dirtyPaths.has(item.path);

  const handleClick = () => {
    if (isFolder) {
      setOpen((prev) => !prev);
    } else {
      onSelect(item);
    }
  };

  return (
    <>
      <ListItemButton
        selected={isSelected}
        onClick={handleClick}
        sx={{
          position: 'relative',
          pl: `${10 + depth * 13}px`,
          pr: 1.25,
          py: 0.4,
          minHeight: 30,
          borderRadius: 0,
          color: isSelected ? tokens.textPrimary : isDirty ? tokens.accentText : tokens.textSecondary,
          backgroundColor: isSelected ? `${tokens.bgRaised} !important` : 'transparent',
          borderLeft: isSelected && !isDirty ? `2px solid ${tokens.accent}` : '2px solid transparent',
          '&:hover': {
            backgroundColor: isSelected ? tokens.bgRaised : tokens.bgSurface,
            color: tokens.textPrimary,
          },
          ...(isDirty
            ? {
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: 3,
                  bottom: 3,
                  width: '1px',
                  backgroundColor: tokens.accent,
                },
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  left: '3px',
                  top: 3,
                  bottom: 3,
                  width: '1px',
                  backgroundColor: tokens.accent,
                },
              }
            : {}),
        }}
      >
        <Box
          sx={{
            width: 14,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            mr: 0.4,
            color: tokens.textMuted,
            flexShrink: 0,
          }}
        >
          {isFolder &&
            (open ? (
              <ChevronDown size={12} strokeWidth={1.8} />
            ) : (
              <ChevronRight size={12} strokeWidth={1.8} />
            ))}
        </Box>
        <Box
          sx={{
            width: 15,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            mr: 0.75,
            color: isFolder
              ? tokens.textSecondary
              : isDirty || isSelected
              ? tokens.accentText
              : tokens.textMuted,
            flexShrink: 0,
          }}
        >
          {isFolder ? (
            open ? (
              <FolderOpen size={13} strokeWidth={1.6} />
            ) : (
              <Folder size={13} strokeWidth={1.6} />
            )
          ) : (
            <FileCode2 size={13} strokeWidth={1.6} />
          )}
        </Box>
        <Typography
          sx={{
            fontFamily: FONT_MONO,
            fontSize: '0.76rem',
            fontWeight: isSelected || isDirty ? 500 : 400,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flexGrow: 1,
          }}
        >
          {item.name}
        </Typography>
        {isDirty && (
          <Typography
            component="span"
            aria-label="Modified"
            sx={{
              fontFamily: FONT_MONO,
              fontSize: '0.68rem',
              color: tokens.accentText,
              ml: 0.75,
              flexShrink: 0,
            }}
          >
            M
          </Typography>
        )}
      </ListItemButton>

      {isFolder && hasChildren && (
        <Collapse in={open} timeout={140} unmountOnExit>
          <List disablePadding>
            {children.map((child) => (
              <RepoFileTreeNode
                key={child.path || child.name}
                item={child}
                selectedPath={selectedPath}
                onSelect={onSelect}
                dirtyPaths={dirtyPaths}
                depth={depth + 1}
                tokens={tokens}
              />
            ))}
          </List>
        </Collapse>
      )}
    </>
  );
}

const EMPTY_SET = new Set();

export default function RepoFileTree({
  nodes = [],
  selectedPath,
  onSelect,
  dirtyPaths = EMPTY_SET,
  tokens,
}) {
  const sorted = useMemo(() => sortFileNodes(nodes), [nodes]);
  return (
    <List disablePadding dense sx={{ py: 0.5 }}>
      {sorted.map((node) => (
        <RepoFileTreeNode
          key={node.path || node.name}
          item={node}
          selectedPath={selectedPath}
          onSelect={onSelect}
          dirtyPaths={dirtyPaths}
          tokens={tokens}
        />
      ))}
    </List>
  );
}
