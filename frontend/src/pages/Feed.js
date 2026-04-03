import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box, Typography, Avatar, IconButton, InputBase,
  Chip, CircularProgress, Button, Fab, Drawer,
  useMediaQuery, useTheme,
} from '@mui/material';
import {
  Search, Notifications, Add, Home,
  Assignment, Public, EmojiEvents,
  Logout,
} from '@mui/icons-material';
import { getPosts } from '../api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import CreatePostCard from '../components/CreatePostCard';

const avatarColor = (name = '') => {
  const colors = ['#1565C0', '#7B1FA2', '#C62828', '#2E7D32', '#E65100', '#00838F'];
  return colors[name.charCodeAt(0) % colors.length];
};

const FILTERS = ['All Post', 'For You', 'Most Liked', 'Most Commented'];

const Feed = () => {
  const { user, logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All Post');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState(2); // 2 = Social tab active

  // Load initial posts
  const fetchPosts = useCallback(async (pageNum = 1, replace = false) => {
    if (pageNum === 1) setLoading(true);
    else setLoadingMore(true);

    try {
      const { data } = await getPosts(pageNum, 10);
      setPosts((prev) => replace ? data.posts : [...prev, ...data.posts]);
      setHasMore(data.pagination.hasMore);
      setPage(pageNum);
    } catch (err) {
      console.error('Fetch posts error:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(1, true);
  }, [fetchPosts]);

  // Sort/filter posts based on active filter tab
  const filteredPosts = React.useMemo(() => {
    let result = [...posts];

    // Apply search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.content?.toLowerCase().includes(q) ||
          p.author?.username?.toLowerCase().includes(q)
      );
    }

    // Apply sort filter
    if (activeFilter === 'Most Liked') {
      result.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
    } else if (activeFilter === 'Most Commented') {
      result.sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0));
    } else if (activeFilter === 'For You') {
      // Show user's own posts first
      result.sort((a) => (a.author?._id === user?._id ? -1 : 1));
    }
    // 'All Post' = default reverse-chronological (already sorted by API)

    return result;
  }, [posts, activeFilter, searchQuery, user]);

  // Prepend new post to feed
  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  // Remove deleted post
  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  return (
    <Box sx={{ bgcolor: '#F0F2F5', minHeight: '100vh', pb: 10 }}>

      {/* ── Top App Bar ── */}
      <Box
        sx={{
          position: 'sticky', top: 0, zIndex: 100,
          bgcolor: 'white', px: 2, py: 1.5,
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <Typography variant="h6" fontWeight={800} color="text.primary">
          Social
        </Typography>

        <Box display="flex" alignItems="center" gap={1}>
          {/* Search bar */}
          <Box sx={{
            display: 'flex', alignItems: 'center',
            bgcolor: '#F0F2F5', borderRadius: 6,
            px: 1.5, py: 0.4, flex: 1, maxWidth: 200,
          }}>
            <InputBase
              placeholder="Search users, posts…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{ fontSize: '0.82rem', flex: 1 }}
            />
            <Search sx={{ color: 'text.secondary', fontSize: 18, ml: 0.5 }} />
          </Box>

          <IconButton size="small">
            <Notifications fontSize="small" />
          </IconButton>

          <Avatar
            sx={{
              bgcolor: avatarColor(user?.username || ''),
              width: 34, height: 34, fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
            }}
            onClick={logout}
            title="Logout"
          >
            {user?.username?.[0]?.toUpperCase()}
          </Avatar>
        </Box>
      </Box>

      {/* ── Main Content ── */}
      <Box sx={{ maxWidth: 640, mx: 'auto', px: { xs: 1.5, sm: 2 }, pt: 2 }}>

        {/* Create Post Card */}
        <CreatePostCard onPostCreated={handlePostCreated} />

        {/* Filter Tabs */}
        <Box
          sx={{
            display: 'flex', gap: 1, mb: 2,
            overflowX: 'auto',
            '&::-webkit-scrollbar': { display: 'none' },
            pb: 0.5,
          }}
        >
          {FILTERS.map((f) => (
            <Chip
              key={f}
              label={f}
              onClick={() => setActiveFilter(f)}
              color={activeFilter === f ? 'primary' : 'default'}
              variant={activeFilter === f ? 'filled' : 'outlined'}
              sx={{
                borderRadius: 6,
                fontWeight: 600,
                fontSize: '0.8rem',
                flexShrink: 0,
                cursor: 'pointer',
                ...(activeFilter === f ? {} : { bgcolor: 'white', borderColor: '#E2E8F0' }),
              }}
            />
          ))}
        </Box>

        {/* Posts Feed */}
        {loading ? (
          <Box display="flex" justifyContent="center" py={6}>
            <CircularProgress color="primary" />
          </Box>
        ) : filteredPosts.length === 0 ? (
          <Box textAlign="center" py={8}>
            <Typography fontSize="3rem">📭</Typography>
            <Typography variant="h6" fontWeight={600} mt={1}>No posts yet</Typography>
            <Typography variant="body2" color="text.secondary">
              Be the first to share something!
            </Typography>
          </Box>
        ) : (
          <>
            {filteredPosts.map((post) => (
              <PostCard key={post._id} post={post} onDelete={handlePostDeleted} />
            ))}

            {/* Load more button */}
            {hasMore && !searchQuery && (
              <Box textAlign="center" py={2}>
                <Button
                  variant="outlined"
                  onClick={() => fetchPosts(page + 1)}
                  disabled={loadingMore}
                  sx={{ borderRadius: 6 }}
                >
                  {loadingMore ? <CircularProgress size={18} /> : 'Load More'}
                </Button>
              </Box>
            )}
          </>
        )}
      </Box>

      {/* ── Floating Action Button (+ icon like TaskPlanet) ── */}
      <Fab
        color="primary"
        size="medium"
        sx={{
          position: 'fixed',
          bottom: 72,
          right: 20,
          boxShadow: '0 4px 16px rgba(21,101,192,0.45)',
        }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        title="Create a post"
      >
        <Add />
      </Fab>

      {/* ── Bottom Navigation Bar (matches TaskPlanet) ── */}
      <Box
        sx={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          bgcolor: '#1565C0',
          display: 'flex', justifyContent: 'space-around', alignItems: 'center',
          py: 1,
          zIndex: 100,
          boxShadow: '0 -2px 12px rgba(21,101,192,0.3)',
        }}
      >
        {[
          { icon: <Home />, label: 'Home', idx: 0 },
          { icon: <Assignment />, label: 'Tasks', idx: 1 },
          { icon: <Public sx={{ fontSize: 28 }} />, label: 'Social', idx: 2 },
          { icon: <EmojiEvents />, label: 'Leaderboard', idx: 3 },
        ].map(({ icon, label, idx }) => (
          <Box
            key={idx}
            sx={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              color: activeTab === idx ? 'white' : 'rgba(255,255,255,0.55)',
              cursor: 'pointer',
              transition: 'color 0.2s',
            }}
            onClick={() => setActiveTab(idx)}
          >
            {/* Highlighted globe for Social tab */}
            {idx === 2 ? (
              <Box sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                borderRadius: '50%', p: 0.75,
                display: 'flex', alignItems: 'center',
              }}>
                {icon}
              </Box>
            ) : (
              React.cloneElement(icon, { sx: { fontSize: 22 } })
            )}
            <Typography sx={{ fontSize: '0.65rem', mt: 0.2 }}>{label}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default Feed;
