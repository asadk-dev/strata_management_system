import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import Link from 'next/link';
import { FiArrowLeft, FiLogOut } from 'react-icons/fi';

export default function ForumPost() {
  const router = useRouter();
  const { id } = router.query;
  const { user, logout } = useAuth();
  const [forum, setForum] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getAuthHeader = () => {
    if (!user) return {};
    return {
      'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
    };
  };

  useEffect(() => {
    if (id) fetchForum();
  }, [id]);

  const fetchForum = async () => {
    try {
      const response = await fetch(`/api/forums/${id}`, {
        headers: getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to fetch forum');
      const data = await response.json();
      setForum(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this forum post?')) return;

    try {
      const response = await fetch(`/api/forums/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to delete forum');
      router.push('/forum');
    } catch (err) {
      setError(err.message);
    }
  };

  // In the handleComment function
  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
  
    try {
      const response = await fetch(`/api/forums/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({ content: newComment })
      });
  
      if (!response.ok) {
        throw new Error('Failed to add comment');
      }
  
      const data = await response.json();
      
      // Update the forum state with the new comment
      setForum(prevForum => ({
        ...prevForum,
        comments: [...prevForum.comments, data.comment]
      }));
      
      setNewComment('');
    } catch (error) {
      setError(error.message);
    }
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 text-center p-4">{error}</div>;
  if (!forum) return <div className="text-center p-4">Forum not found</div>;

  return (
    <div className="min-h-screen">
      <header className="bg-blue-600 text-white">
        <div className="w-full px-2">
          <div className="flex justify-between items-center h-16">
            <Link href="/forum" className="flex items-center text-white hover:text-gray-200 ml-2">
              <FiArrowLeft className="mr-2" /> Back to Forums
            </Link>
            <button
              onClick={() => {
                logout();
                router.push('/');
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded flex items-center mr-2"
            >
              <FiLogOut className="mr-2" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-6">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-2">{forum.title}</h1>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>Posted by {forum.authorId}</span>
                  <span>•</span>
                  <span>{new Date(forum.createdAt).toLocaleDateString()}</span>
                  <span>•</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold
                    ${forum.category === 'Announcements' ? 'bg-red-100 text-red-800' : 
                    forum.category === 'Maintenance' ? 'bg-yellow-100 text-yellow-800' :
                    forum.category === 'Improvements' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'}`}>
                    {forum.category}
                  </span>
                </div>
              </div>
              {user && (forum.authorId === user.username || user.isAdmin) && user.role !== 'guest' && (
                <button
                  onClick={handleDelete}
                  className="text-red-600 hover:text-red-800"
                >
                  Delete Post
                </button>
              )}
            </div>
            <p className="text-gray-700 whitespace-pre-wrap">{forum.content}</p>
          </div>

          <div className="border-t">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Comments ({forum.comments.length})</h2>
              {user && user.role !== 'guest' ? (
                <form onSubmit={handleComment} className="mb-6">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full p-2 border rounded-md mb-2"
                    rows="3"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  >
                    Post Comment
                  </button>
                </form>
              ) : user?.role === 'guest' ? (
                <p className="text-gray-500 mb-6 italic">Guest users cannot post comments</p>
              ) : (
                <p className="text-gray-500 mb-6">Please log in to comment</p>
              )}

              <div className="space-y-4">
                {forum.comments.map((comment) => (
                  <div key={comment.id} className="border-b pb-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-sm text-gray-500">
                        <span className="font-medium">{comment.authorId}</span>
                        <span className="mx-2">•</span>
                        <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <p className="text-gray-700">{comment.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}