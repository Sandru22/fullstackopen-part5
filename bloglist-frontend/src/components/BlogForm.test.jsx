import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'
import { expect } from 'vitest'

test('calls createBlog with correct details when a new blog is created', async () => {
    const mockCreateBlog = vi.fn()

    render(<BlogForm createBlog={mockCreateBlog} />)

    const titleInput = screen.getByLabelText('title:')
    const authorInput = screen.getByLabelText('author:')
    const urlInput = screen.getByLabelText('url:')
    const createButton = screen.getByText('create')

    await userEvent.type(titleInput, 'Test Blog Title')
    await userEvent.type(authorInput, 'Test Author')
    await userEvent.type(urlInput,'https://test-url.com')

    await userEvent.click(createButton)

    expect(mockCreateBlog).toBeCalledTimes(1)

    expect(mockCreateBlog).toBeCalledWith({
        title: 'Test Blog Title',
        author: 'Test Author',
        url: 'https://test-url.com'    
    })
})