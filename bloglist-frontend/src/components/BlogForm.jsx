import { useState } from 'react'

const BlogForm = ({ createBlog }) => {
  const [newBlog, setNewBlog] = useState({
    title: '',
    author: '',
    url: '' })

  const handleChange = (event) => {
    const { name, value } = event.target
    setNewBlog({
      ...newBlog,
      [name]: value
    })
  }

  const addBlog = (event) => {
    event.preventDefault()
    createBlog({
      title: newBlog.title,
      author: newBlog.author,
      url: newBlog.url
    })

    setNewBlog({
      title: '',
      author: '',
      url: ''
    })
  }

  return (
    <div>
      <h2>Create a new Blog</h2>
      <form onSubmit={addBlog}>
        <div>
          <label htmlFor="title">
            title:
            <input
              id="title"
              type="text"
              name="title"
              value={newBlog.title}
              onChange={handleChange}
              placeholder="Enter blog title"
            />
          </label>
        </div>
        <div>
          <label htmlFor="author">
          author:
            <input
              id="author"
              type="text"
              name="author"
              value={newBlog.author}
              onChange={handleChange}
              placeholder="Enter blog author"
            />
          </label>
        </div>
        <div>
          <label htmlFor="url">
              url:
            <input
              id="url"
              type="text"
              name="url"
              value={newBlog.url}
              onChange={handleChange}
              placeholder="Enter blog URL"
            />
          </label>
        </div>
        <button type="submit">create</button>
      </form>
    </div>
  )
}

export default BlogForm