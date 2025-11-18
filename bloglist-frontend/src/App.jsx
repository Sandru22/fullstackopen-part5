import { useState, useEffect, useMemo } from 'react'
import Blog from './components/Blog'
import blogService from './services/blogs'
import loginService from './services/login'
import BlogForm from './components/BlogForm'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)

  const [showBlogForm, setShowBlogForm] = useState(false)

  useEffect(() => {
    blogService.getAll().then(blogs =>
      setBlogs(blogs)
    )
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const handleLogin = async event => {
    event.preventDefault()

    try {
      const user = await loginService.login({ username, password })
      blogService.setToken(user.token)
      window.localStorage.setItem(
        'loggedBlogappUser', JSON.stringify(user)
      )

      setUser(user)
      setUsername('')
      setPassword('')
    } catch {
      setErrorMessage('wrong credentials')
      setTimeout(() => {
        setErrorMessage(null)
      }, 5000)
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    setUser(null)
    blogService.setToken(null)
  }

const handleBlogSubmit = async (blogObject) => {
  try {
    const createdBlog = await blogService.create(blogObject)
    
    // attach full user object so Blog component can detect ownership
    const blogWithUser = { ...createdBlog, user }

    setBlogs(blogs.concat(blogWithUser))
    setShowBlogForm(false)
    setErrorMessage(`A new blog "${createdBlog.title}" by ${createdBlog.author} added`)
    setTimeout(() => setErrorMessage(null), 5000)
  } catch {
    setErrorMessage('Error creating blog')
    setTimeout(() => setErrorMessage(null), 5000)
  }
}

  const updateBlog = async (id, updatedBlog) => {
    try {
      const returnedBlog = await blogService.update(id, updatedBlog)
      const originalBlog = await blogs.find(blog => blog.id === id)
      const blogWithUser = { ...returnedBlog, user: originalBlog.user }

      setBlogs(blogs.map(blog =>
        blog.id === id ? blogWithUser : blog
      ))
    } catch {
      setErrorMessage('Error updating blog')
      setTimeout(() => {
        setErrorMessage(null)
      }, 5000)
    }
  }


  const deleteBlog = async (id) => {
    try {
      await blogService.remove(id)
      setBlogs(blogs.filter(blog => blog.id !== id))
      setErrorMessage('Blog deleted successfully')
      setTimeout(() => {
        setErrorMessage(null)
      }, 5000)
    } catch {
      setErrorMessage('Error deleting blog')
      setTimeout(() => {
        setErrorMessage(null)
      }, 5000)
    }
  }

  const toggleBlogForm = () => {
    setShowBlogForm(!showBlogForm)
  }

  const sortedBlogs = useMemo(() => {
    return [...blogs].sort((a, b) => b.likes - a.likes)
  }, [blogs])

  if (user === null) {
    return (
      <div>
        <h2>Log in to application</h2>
        {errorMessage && (
          <div style={{
            color: 'red',
            background: 'lightgrey',
            fontSize: 20,
            borderStyle: 'solid',
            borderRadius: 5,
            padding: 10,
            marginBottom: 10
          }}>
            {errorMessage}
          </div>
        )}
        <form onSubmit={handleLogin}>
          <div>
            <label>
              username
              <input
                id = "username"
                type="text"
                value={username}
                onChange={({ target }) => setUsername(target.value)}
              />
            </label>
          </div>
          <div>
            <label>
              password
              <input
               id = "password"
                type="password"
                value={password}
                onChange={({ target }) => setPassword(target.value)}
              />
            </label>
          </div>
          <button type="submit">login</button>
        </form>
      </div>
    )
  }

  return (
    <div>
      <h2>blogs</h2>
      <p>
        {user.name} logged in
        <button onClick={handleLogout} style={{ marginLeft: '10px' }}>
          logout
        </button>
      </p>

      {errorMessage && (
        <div style={{
          color: errorMessage.includes('Error') || errorMessage.includes('Wrong') ? 'red' : 'green',
          background: 'lightgrey',
          fontSize: 20,
          borderStyle: 'solid',
          borderRadius: 5,
          padding: 10,
          marginBottom: 10
        }}>
          {errorMessage}
        </div>
      )}

      <button onClick={toggleBlogForm}>
        {showBlogForm ? 'cancel' : 'new blog'}
      </button>



      {showBlogForm && (
        <BlogForm
          createBlog={handleBlogSubmit}
        />
      )}

      {sortedBlogs.map(blog =>
        <Blog key={blog.id} blog={blog} updateBlog={updateBlog} user={user} deleteBlog={deleteBlog} />
      )
      }
    </div>
  )
}

export default App