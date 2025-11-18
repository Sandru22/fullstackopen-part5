import { useState } from 'react'

const Blog = ({ blog, updateBlog, deleteBlog, user }) => {
  const [showDetails, setShowDetails] = useState(false)

  const toggleDetails = () => {
    setShowDetails(!showDetails)
  }

  const handleLike = async () => {
    const updatedBlog = {
      ...blog,
      likes: blog.likes + 1,
      user: blog.user.id || blog.user
    }

    await updateBlog(blog.id, updatedBlog)
  }

  const handleDelete = async () => {
    if (window.confirm(`Remove blog '${blog.title}' by ${blog.author}?`)) {
      await deleteBlog(blog.id)
    }
  }

  const isBlogOwner = user && blog.user && user.username === blog.user.username
  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5
  }

  const delteStyle = {
    background: 'linear-gradient(#4682b4, #1e90ff)',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: 'pointer'
  }

  return (
    <div style={blogStyle} className='Blog'>
      <div className='BlogSummary'>
        {blog.title} {blog.author}
        <button onClick={toggleDetails} className='toggles-details-btn'>
          {showDetails ? 'hide' : 'view'}
        </button>
      </div>

      {showDetails && (
        <div className='BlogDetails'>
          <div className='BlogUrl'>URL: {blog.url}</div>
          <div className='BlogLikes'>Likes: {blog.likes}
            <button onClick={handleLike} className='like-btn'>like</button>
          </div>
          <div className='BlogUser'>Added by: {blog.user?.name || blog.user?.username}</div>
          {isBlogOwner &&
            (<div>

              <button onClick={handleDelete} style={delteStyle} className='delete-btn'>remove</button>
            </div>)}
        </div>

      )}
    </div>
  )
}


export default Blog