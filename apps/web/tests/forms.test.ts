import test from 'node:test'
import assert from 'node:assert/strict'
import {
  loginSchema,
  registerSchema,
  complaintSubmitSchema,
  assignmentSchema,
  evidenceSchema,
  staffCreateSchema,
  categoryCreateSchema,
} from '../src/schemas/forms.ts'

test('loginSchema validates valid and invalid credentials', () => {
  assert.equal(loginSchema.safeParse({ email: 'citizen@civicfix.example', password: 'secret' }).success, true)
  assert.equal(loginSchema.safeParse({ email: 'not-an-email', password: 'secret' }).success, false)
  assert.equal(loginSchema.safeParse({ email: 'citizen@civicfix.example', password: '' }).success, false)
})

test('registerSchema enforces password match and length', () => {
  assert.equal(
    registerSchema.safeParse({
      full_name: 'Ayesha Khan',
      email: 'ayesha@civicfix.example',
      password: 'Password123!',
      confirm_password: 'Password123!',
    }).success,
    true,
  )
  const mismatch = registerSchema.safeParse({
    full_name: 'Ayesha Khan',
    email: 'ayesha@civicfix.example',
    password: 'Password123!',
    confirm_password: 'Different123!',
  })
  assert.equal(mismatch.success, false)
})

test('complaintSubmitSchema validates UUID, description length, and coordinates', () => {
  const valid = complaintSubmitSchema.safeParse({
    category_id: '550e8400-e29b-41d4-a716-446655440000',
    title: 'Broken streetlight',
    description: 'Streetlight pole near University Road is not working since Tuesday.',
    address_text: 'University Road, Peshawar',
    latitude: 34.0151,
    longitude: 71.5249,
  })
  assert.equal(valid.success, true)

  const badCoords = complaintSubmitSchema.safeParse({
    category_id: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Valid description length here.',
    latitude: 95,
    longitude: 71.5249,
  })
  assert.equal(badCoords.success, false)
})

test('authority schemas (assignment, evidence, staffCreate, categoryCreate) validate under Zod v4', () => {
  assert.equal(
    assignmentSchema.safeParse({
      assigned_to: '550e8400-e29b-41d4-a716-446655440000',
      team_name: 'Zone A Crew',
      notes: 'Inspect today',
    }).success,
    true,
  )
  assert.equal(evidenceSchema.safeParse({ note: 'ok' }).success, false)
  assert.equal(evidenceSchema.safeParse({ note: 'Repaired valve and tested flow.' }).success, true)
  assert.equal(
    staffCreateSchema.safeParse({
      full_name: 'Bilal Ahmad',
      email: 'bilal@civicfix.example',
      password: 'Password123!',
      role_slug: 'field_staff',
    }).success,
    true,
  )
  assert.equal(
    categoryCreateSchema.safeParse({
      slug: 'fallen_trees',
      name: 'Fallen Trees',
      description: '',
      default_priority_weight: 20,
    }).success,
    true,
  )
  assert.equal(
    categoryCreateSchema.safeParse({
      slug: 'Invalid Slug!',
      name: 'Fallen Trees',
      default_priority_weight: 20,
    }).success,
    false,
  )
})
