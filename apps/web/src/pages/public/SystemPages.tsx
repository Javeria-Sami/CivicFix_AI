import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function UnauthorizedPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md rounded-[16px] border border-[#E7EDF2] bg-white p-8 text-center">
        <h1 className="text-2xl font-bold text-[#142B45]">Access Denied</h1>
        <p className="mt-2 text-sm text-[#667085]">
          Your account role does not have permission to view this page.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link to="/"><Button variant="outline">Go Home</Button></Link>
          <Link to="/login"><Button>Sign In</Button></Link>
        </div>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md rounded-[16px] border border-[#E7EDF2] bg-white p-8 text-center">
        <h1 className="text-2xl font-bold text-[#142B45]">Page Not Found</h1>
        <p className="mt-2 text-sm text-[#667085]">
          The page you requested does not exist.
        </p>
        <div className="mt-5">
          <Link to="/"><Button>Return Home</Button></Link>
        </div>
      </div>
    </div>
  )
}
