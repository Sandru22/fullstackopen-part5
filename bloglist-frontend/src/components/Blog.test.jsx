import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'
import { expect } from 'vitest'

test('renders blog title and author by default, but not URL or likes', () => {
    const blog = {
        title: 'Test Blog Title',
        author: 'Test Author',
        url: 'https://test-url.com',
        likes: 5,
        user: {
            name: 'Test User',
            username: 'testuser'
        }
    }

    const mockUser = {
        name: 'Test User',
        username: 'testuser'
    }

    render(<Blog blog={blog} user={mockUser}/>)

    const summaryElement = screen.getAllByText(`${blog.title} ${blog.author}`)
    expect(summaryElement).toBeDefined()

    const urlElement = screen.queryByText(`Link: ${blog.url}`)
    expect(urlElement).toBeNull()

    const likesElement = screen.queryByText(`Likes ${blog.likes}`)
    expect(likesElement).toBeNull()

    const viewButton = screen.getByText('view')
    expect(viewButton).toBeDefined()

})

test('shows URL and likes when view button is clicked', async () => {
  const blog = {
    title: 'Test Blog Title',
    author: 'Test Author',
    url: 'https://test-url.com',
    likes: 5,
    user: {
      name: 'Test User',
      username: 'testuser'
    }
  }

  const mockUser = {
    name: 'Test User',
    username: 'testuser'
  }

  render(<Blog blog={blog} user={mockUser} />)

  const viewButton = screen.getByText('view')
  await userEvent.click(viewButton)

  const urlElement = screen.queryByText(`Link: ${blog.url}`)
  expect(urlElement).toBeDefined()

  const likesElement = screen.queryByText(`Likes ${blog.likes}`)
  expect(likesElement).toBeDefined()

  const hideButton = screen.queryByText('hide')
  expect(hideButton).toBeDefined()

  const userElement = screen.getByText(/Added by:/)
  expect(userElement).toBeDefined()

})

test('calls updateBlog twice when like button is clicked twice', async () => {
  const blog = {
    title: 'Test Blog Title',
    author: 'Test Author',
    url: 'https://test-url.com',
    likes: 5,
    user: {
      name: 'Test User',
      username: 'testuser'
    }
  }

  const mockUser = {
    name: 'Test User',
    username: 'testuser'
  }

  const mockUpdateBlog = vi.fn()

  render(
    <Blog
    blog = {blog}
    user={mockUser}
    updateBlog={mockUpdateBlog}/>
  )

  const viewButton = screen.getByText('view')
  await userEvent.click(viewButton)

  const likeButton = screen.getByText('like')

  await userEvent.click(likeButton)
  await userEvent.click(likeButton)

  expect(mockUpdateBlog).toHaveBeenCalledTimes(2)
})