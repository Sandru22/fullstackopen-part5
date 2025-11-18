const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')

describe('Blog app', () => {
    beforeEach(async ({ page, request }) => {

        await request.post('http://localhost:3001/api/testing/reset')

        await request.post('http://localhost:3001/api/users', {
            data: {
                name: 'Matti Luukkainen',
                username: 'mluukkai',
                password: 'salainen'
            }
        })

        await page.goto('http://localhost:5173')
    })

    test('Login form is shown', async ({ page }) => {

        await expect(page.getByRole('heading', { name: 'Log in to application' })).toBeVisible()

        await expect(page.getByLabel('username')).toBeVisible()

        await expect(page.getByLabel('password')).toBeVisible()

        await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
    })

    describe('Login', () => {
        test('succeeds with correct credentials', async ({ page }) => {

            await loginWith(page, 'mluukkai', 'salainen')

            await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
        })

        test('fails with wrong credentials', async ({ page }) => {
            await loginWith(page, 'mluukkai', 'salainen')

            await expect(page.getByText('wrong credentials')).toBeVisible()
            await expect(page.getByText('Matti Luukkainen logged in')).not.toBeVisible()

        })
    })

    describe('When logged in', () => {
        beforeEach(async ({ page, request }) => {
            await request.post('http://localhost:3001/api/testing/reset')

            await request.post('http://localhost:3001/api/users', {
                data: {
                    name: 'Matti Luukkainen',
                    username: 'mluukkai',
                    password: 'salainen'
                }
            })

            await page.goto('http://localhost:5173')

            await loginWith(page, 'mluukkai', 'salainen')

        })

        test('a new blog can be created', async ({ page }) => {
            await createBlog(page, 'Test Blog Title', 'Test Author', 'https://test-url.com')
            await expect(page.getByText('A new blog "Test Blog Title" by Test Author added')).toBeVisible()
        })
        test('blog can be liked', async ({ page }) => {
            const uniqueTitle = `Blog to like ${Date.now()}`
            await createBlog(page, `${uniqueTitle}`, 'Test Author', 'https://test-url.com')

            await page.getByText(`${uniqueTitle} Test Author`).getByRole('button', { name: 'view' }).click()

            await expect(page.getByText('Likes: 0')).toBeVisible()

            await page.getByRole('button', { name: 'like' }).click()

            await expect(page.getByText('Likes: 1')).toBeVisible()

            await page.getByRole('button', { name: 'like' }).click()

            await expect(page.getByText('Likes: 2')).toBeVisible()
        })
    })
    describe('and a blog exists', () => {
        beforeEach(async ({ page, request }) => {
            await request.post('http://localhost:3001/api/testing/reset')

            await request.post('http://localhost:3001/api/users', {
                data: {
                    name: 'Matti Luukkainen',
                    username: 'mluukkai',
                    password: 'salainen'
                }
            })

            await page.goto('http://localhost:5173')

            await page.waitForTimeout(500)

            await loginWith(page, 'mluukkai', 'salainen')

            await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
            await expect(page.getByRole('button', { name: 'new blog' })).toBeVisible()
        })

        test('user can delete their own blog', async ({ page }) => {
            const uniqueTitle = `Blog to delete ${Date.now()}`
            await createBlog(page, uniqueTitle, 'Test Author', 'https://test-url.com')

            await page.getByText(`${uniqueTitle} Test Author`).getByRole('button', { name: 'view' }).click()

            page.once('dialog', dialog => {
                expect(dialog.type()).toBe('confirm')
                dialog.accept()
            })

            await page.getByRole('button', { name: 'remove' }).click()

            await expect(page.getByText(`${uniqueTitle} Test Author`)).not.toBeVisible()

            await expect(page.getByText('Blog deleted successfully')).toBeVisible()

        })

        test('only the user who added the blog sees the delete button', async ({ page, request, browser }) => {
            const uniqueTitle = `Blog visibility test ${Date.now()}`
            await createBlog(page, uniqueTitle, 'Test Author', 'https://test-url.com')
            await page.getByText(`${uniqueTitle} Test Author`).getByRole('button', { name: 'view' }).click()
            await expect(page.getByRole('button', { name: 'remove' })).toBeVisible()


            await request.post('http://localhost:3001/api/users', {
                data: {
                    name: 'Other User',
                    username: 'other',
                    password: 'password'
                }
            })

            await page.getByRole('button', { name: 'logout' }).click()

            await loginWith(page, 'other', 'password')

            await page.getByText(`${uniqueTitle} Test Author`).getByRole('button', { name: 'view' }).click()

            await expect(page.getByRole('button', { name: 'remove' })).not.toBeVisible()
        })

        test('blogs are sorted by likes, highest first', async ({ page }) => {
            await createBlog(page, 'Blog1', 'Test Author', 'https://test-url.com')
            await createBlog(page, 'Blog2', 'Test Author', 'https://test-url.com')
            await createBlog(page, 'Blog3', 'Test Author', 'https://test-url.com')


            await page.getByText(`Blog1 Test Author`).getByRole('button', { name: 'view' }).click()
            await page.getByRole('button', { name: 'like' }).click()
            await page.getByRole('button', { name: 'like' }).click()
            await page.getByRole('button', { name: 'hide' }).click()

            await page.getByText(`Blog2 Test Author`).getByRole('button', { name: 'view' }).click()
            await page.getByRole('button', { name: 'like' }).click()
            await page.getByRole('button', { name: 'hide' }).click()

            await page.getByText(`Blog3 Test Author`).getByRole('button', { name: 'view' }).click()
            await page.getByRole('button', { name: 'like' }).click()
            await page.getByRole('button', { name: 'like' }).click()
            await page.waitForTimeout(500)
            await page.getByRole('button', { name: 'like' }).click()
            await page.getByRole('button', { name: 'hide' }).click()

            await page.reload()

            await expect(page.locator('.blog').first()).toContainText('Blog3')
            await expect(page.locator('.blog').nth(1)).toContainText('Blog1')
            await expect(page.locator('.blog').last()).toContainText('Blog2')
        })


    })

})


