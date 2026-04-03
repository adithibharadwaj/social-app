import React, { useState } from 'react';
import {
  Card, CardContent, CardMedia, Avatar, Box, Typography,
  IconButton, Button, TextField, Divider, Collapse,
  Menu, MenuItem, Chip,
} from '@mui/material';
import {
  FavoriteBorder, Favorite, ChatBubbleOutline,
  MoreVert, Send, Delete,
} from '@mui/icons-material';
import { toggleLike, addComment, deletePost, deleteComment } from '../api';
import { useAuth } from '../context/AuthContext';
import { format } from 'timeago.js';

// Generate a consistent color for user avatars without images
const avatarColor = (name = '') => {
  const colors = ['#1565C0', '#7B1FA2', '#C62828', '#2E7D32', '#E65100', '#00838F'];
  return colors[name.charCodeAt(0) % colors.length];
};

// Render hashtags in blue inside post text
const RenderText = ({ text }) => {
  if (!text) return null;
  const parts = text.split(/(#\w+)/g);
  return (
    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, color: 'text.primary' }}>
      {parts.map((part, i) =>
        part.startsWith('#')
          ? <span key={i} style={{ color: '#1565C0', fontWeight: 500 }}>{part}</span>
          : part
      )}
    </Typography>
  );
};

const PostCard = ({ post, onDelete }) => {
  const { user } = useAuth();

  // Local state — updated instantly on like/comment for responsive feel
  const [likes, setLikes] = useState(post.likes || []);
  const [comments, setComments] = useState(post.comments || []);
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const isLiked = user && likes.some((l) => l.userId === user._id || l.userId?._id === user._id);
  const isAuthor = user && (post.author?._id === user._id || post.author === user._id);

  // Toggle like — optimistic update for instant feedback
  const handleLike = async () => {
    if (!user) return;
    const wasLiked = isLiked;
    // Optimistic update
    if (wasLiked) {
      setLikes((prev) => prev.filter((l) => (l.userId?._id || l.userId) !== user._id));
    } else {
      setLikes((prev) => [...prev, { userId: user._id, username: user.username }]);
    }
    try {
      await toggleLike(post._id);
    } catch {
      // Revert on failure
      setLikes(post.likes);
    }
  };

  // Add comment
  const handleComment = async () => {
    if (!commentText.trim() || !user) return;
    setCommentLoading(true);
    try {
      const { data } = await addComment(post._id, commentText.trim());
      setComments((prev) => [...prev, data.comment]);
      setCommentText('');
    } catch (err) {
      console.error('Comment error:', err);
    } finally {
      setCommentLoading(false);
    }
  };

  // Delete a comment
  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(post._id, commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      console.error('Delete comment error:', err);
    }
  };

  // Delete post
  const handleDeletePost = async () => {
    setAnchorEl(null);
    try {
      await deletePost(post._id);
      onDelete(post._id);
    } catch (err) {
      console.error('Delete post error:', err);
    }
  };

  const authorName = post.author?.username || 'Unknown';
  const timeAgo = format(new Date(post.createdAt));
  const fullDate = new Date(post.createdAt).toLocaleString('en-IN', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });

  return (
    <Card sx={{ mb: 2, borderRadius: '16px', overflow: 'hidden' }}>
      <CardContent sx={{ pb: 1 }}>
        {/* Author row */}
        <Box display="flex" alignItems="flex-start" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1.5}>
            <Avatar
              sx={{ bgcolor: avatarColor(authorName), width: 46, height: 46, fontWeight: 700 }}
            >
              {authorName[0]?.toUpperCase()}
            </Avatar>
            <Box>
              <Typography fontWeight={700} fontSize="0.95rem">{authorName}</Typography>
              <Typography variant="caption" color="text.secondary">@{authorName.toLowerCase()}</Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {fullDate}
              </Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={1}>
            {/* Follow chip — visual only, not functional in this version */}
            {user && !isAuthor && (
              <Chip
                label="Follow"
                size="small"
                color="primary"
                sx={{ borderRadius: 6, fontWeight: 600, fontSize: '0.75rem' }}
              />
            )}
            {isAuthor && (
              <>
                <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
                  <MoreVert fontSize="small" />
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={() => setAnchorEl(null)}
                  PaperProps={{ sx: { borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.12)' } }}
                >
                  <MenuItem onClick={handleDeletePost} sx={{ color: 'error.main', gap: 1 }}>
                    <Delete fontSize="small" /> Delete Post
                  </MenuItem>
                </Menu>
              </>
            )}
          </Box>
        </Box>

        {/* Post text content */}
        {post.content && (
          <Box mt={2}>
            <RenderText text={post.content} />
          </Box>
        )}
      </CardContent>

      {/* Post image */}
      {post.imageUrl && (
        <CardMedia
          component="img"
          image={post.imageUrl}
          alt="Post image"
          sx={{ maxHeight: 400, objectFit: 'cover', width: '100%' }}
        />
      )}

      <CardContent sx={{ pt: 1.5, pb: '12px !important' }}>
        {/* Like & Comment action bar */}
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton onClick={handleLike} size="small" sx={{ color: isLiked ? 'error.main' : 'text.secondary' }}>
            {isLiked ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
          </IconButton>
          <Typography variant="body2" color="text.secondary" sx={{ minWidth: 20 }}>
            {likes.length}
          </Typography>

          <IconButton
            size="small"
            onClick={() => setShowComments((p) => !p)}
            sx={{ color: showComments ? 'primary.main' : 'text.secondary', ml: 0.5 }}
          >
            <ChatBubbleOutline fontSize="small" />
          </IconButton>
          <Typography variant="body2" color="text.secondary">
            {comments.length}
          </Typography>

          {/* Likes usernames preview */}
          {likes.length > 0 && (
            <Typography variant="caption" color="text.secondary" sx={{ ml: 1, fontStyle: 'italic' }}>
              Liked by {likes.slice(0, 2).map((l) => l.username).join(', ')}
              {likes.length > 2 ? ` +${likes.length - 2} more` : ''}
            </Typography>
          )}
        </Box>

        {/* Comments section */}
        <Collapse in={showComments}>
          <Divider sx={{ my: 1.5 }} />

          {/* Existing comments */}
          {comments.length > 0 && (
            <Box mb={1.5} sx={{ maxHeight: 200, overflowY: 'auto' }}>
              {comments.map((c) => (
                <Box key={c._id} display="flex" alignItems="flex-start" gap={1} mb={1}>
                  <Avatar sx={{ width: 28, height: 28, bgcolor: avatarColor(c.username), fontSize: '0.7rem' }}>
                    {c.username?.[0]?.toUpperCase()}
                  </Avatar>
                  <Box flex={1} sx={{ bgcolor: '#F0F2F5', borderRadius: 2, px: 1.5, py: 0.75 }}>
                    <Typography variant="caption" fontWeight={700}>{c.username}</Typography>
                    <Typography variant="body2" fontSize="0.82rem">{c.text}</Typography>
                  </Box>
                  {user && (c.userId === user._id || c.userId?._id === user._id || isAuthor) && (
                    <IconButton size="small" onClick={() => handleDeleteComment(c._id)} sx={{ mt: 0.25 }}>
                      <Delete sx={{ fontSize: 14, color: 'text.disabled' }} />
                    </IconButton>
                  )}
                </Box>
              ))}
            </Box>
          )}

          {/* Add comment input */}
          {user && (
            <Box display="flex" gap={1} alignItems="flex-end">
              <Avatar sx={{ width: 32, height: 32, bgcolor: avatarColor(user.username), fontSize: '0.75rem' }}>
                {user.username?.[0]?.toUpperCase()}
              </Avatar>
              <TextField
                fullWidth
                size="small"
                placeholder="Write a comment…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleComment()}
                multiline
                maxRows={3}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 6, bgcolor: '#F0F2F5', '& fieldset': { border: 'none' } } }}
              />
              <IconButton
                color="primary"
                onClick={handleComment}
                disabled={!commentText.trim() || commentLoading}
                sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' }, '&:disabled': { bgcolor: '#ccc' } }}
                size="small"
              >
                <Send fontSize="small" />
              </IconButton>
            </Box>
          )}
        </Collapse>
      </CardContent>
    </Card>
  );
};

export default PostCard;
