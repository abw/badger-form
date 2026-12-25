import { createForm, defineFields, Submit } from '@/lib/index'

{/* START */}
// PRETEND: import { createForm, defineFields, Submit } from '@abw/badger-form'

// The type for everything we know about a user
type User = {
  name:            string
  email:           string
  password:        string
  confirmPassword: string
  remember:        boolean
}

// Define all of the fields once.  They're checked against the User type.
const userFields = defineFields<User>({
  name:            { label: 'Your Name', required: true },
  email:           { label: 'Email Address', required: true },
  password:        { label: 'Password', type: 'password', required: true },
  confirmPassword: { label: 'Confirm Password', type: 'password', required: true },
  remember:        { type: 'checkbox', text: 'Remember me' },
})

// Each form only uses some of them
type Login = Pick<User, 'email' | 'password' | 'remember'>
type Register = Pick<User, 'name' | 'email' | 'password' | 'confirmPassword'>

const login    = createForm<Login>()
const register = createForm<Register>()

const SharedFields = () =>
  <div className="grid-2 gap-4">
    <login.Form fields={userFields} onSubmit={() => ({ ok: true })}>
      <h4>Login</h4>
      <login.Fields names="email password"/>
      <login.Field name="remember"/>
      <Submit text="Login"/>
    </login.Form>
    <register.Form fields={userFields} onSubmit={() => ({ ok: true })}>
      <h4>Register</h4>
      <register.Fields names="name email password confirmPassword"/>
      <Submit text="Register"/>
    </register.Form>
  </div>

export default SharedFields
