import React, { useState, useRef } from 'react';
import {
  Card, CardContent, Box, Typography, TextField,
  Button, Avatar, IconButton, Chip, CircularProgress, Alert,
} from '@mui/material';
import {
  PhotoCamera, EmojiEmotions, Send, Close,
} from '@mui/icons-material';
import { createPost } from '../api';
import { useAuth } from '../context/AuthContext';

const avatarColor = (name = '') => {
  const colors = ['#1565C0', '#7B1FA2', '#C62828', '#2E7D32', '#E65100', '#00838F'];
  return colors[name.charCodeAt(0) % colors.length];
};

const CreatePostCard = ({ onPostCreated }) => {
  const { user } = useAuth();
  const fileRef = useRef(null);

  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB');
      return;
    }
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setError('');
  };

  const removeImage = () => {
    setImage(null);
    setPreview('');
    fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!content.trim() && !image) {
      setError('Add some text or an image to post');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      if (content.trim()) formData.append('content', content.trim());
      if (image) formData.append('image', image);

      const { data } = await createPost(formData);
      onPostCreated(data.post);
      setContent('');
      setImage(null);
      setPreview('');
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ mb: 2, borderRadius: '16px' }}>
      <CardContent>
        {/* Header row */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" fontWeight={700}>Create Post</Typography>
          <Box display="flex" gap={0.5}>
            <Chip label="All" size="small" color="primary" sx={{ borderRadius: 6, fontWeight: 600 }} />
            <Chip label="Promotions" size="small" variant="outlined" sx={{ borderRadius: 6 }} />
          </Box>
        </Box>

        {/* Text area row */}
        <Box display="flex" gap={1.5} alignItems="flex-start">
          <Avatar
            sx={{ bgcolor: avatarColor(user?.username || ''), width: 38, height: 38, mt: 0.5, fontWeight: 700, fontSize: '0.9rem' }}
          >
            {user?.username?.[0]?.toUpperCase()}
          </Avatar>
          <TextField
            fullWidth
            multiline
            minRows={2}
            maxRows={6}
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => { setContent(e.target.value); setError(''); }}
            variant="standard"
            InputProps={{ disableUnderline: false }}
            sx={{
              '& .MuiInput-underline:before': { borderBottomColor: '#E2E8F0' },
              '& .MuiInput-underline:hover:before': { borderBottomColor: '#1565C0' },
            }}
          />
        </Box>

        {/* Image preview */}
        {preview && (
          <Box mt={2} position="relative" display="inline-block">
            <img
              src={preview}
              alt="Preview"
              style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 10, display: 'block' }}
            />
            <IconButton
              size="small"
              onClick={removeImage}
              sx={{
                position: 'absolute', top: 4, right: 4,
                bgcolor: 'rgba(0,0,0,0.6)', color: 'white',
                '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
              }}
            >
              <Close fontSize="small" />
            </IconButton>
          </Box>
        )}

        {error && <Alert severity="error" sx={{ mt: 1.5, borderRadius: 2, py: 0 }}>{error}</Alert>}

        {/* Action bar - matches TaskPlanet's camera, emoji, post button row */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mt={2}>
          <Box display="flex" alignItems="center" gap={0.5}>
            {/* Hidden file input */}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleImageSelect}
            />
            <IconButton
              size="small"
              color="primary"
              onClick={() => fileRef.current?.click()}
              title="Add photo"
            >
              <PhotoCamera />
            </IconButton>
            <IconButton size="small" color="primary" title="Emoji">
              <EmojiEmotions />
            </IconButton>
          </Box>

          <Button
            variant="contained"
            size="small"
            endIcon={loading ? <CircularProgress size={14} color="inherit" /> : <Send fontSize="small" />}
            onClick={handleSubmit}
            disabled={loading || (!content.trim() && !image)}
            sx={{ borderRadius: 6, px: 3 }}
          >
            Post
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default CreatePostCard;
