
import { Progress } from '../ui/progress'
import { CreditCard, Ticket, X } from 'lucide-react'
import { IconWrapper } from '../ui/icon-wrapper'

const CurrentPlan = () => {
  return (
    <section className="flex flex-col gap-3 mt-2">
        <div className="flex items-center justify-between" >
          <div className="flex flex-col gap-1">
            <h2 className="text-xl ">Current Subscription</h2>
            <p className="text-muted-foreground">
              Your plan and monthly credit allowance.
            </p>
          </div>

          <span className="mr-5 inline-flex items-center gap-1.5 rounded-full bg-chart-3/10 px-3 py-1.5 text-xs font-semibold text-chart-3">
            <span className="h-1.5 w-1.5 rounded-full bg-chart-3"></span> Active
          </span>
        </div>

        <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
          <div className="flex gap-5 ">
            <section className="flex flex-col gap-3">
              <div className="flex gap-3 items-center pb-5 border-b pl-1">
                <div className="rounded-full p-3 bg-accent right-5">
                  <IconWrapper IconName={Ticket} />
                </div>

                <div>
                  <p className="text-2xl font-semibold">Explorer</p>
                  <p className="text-muted-foreground">₹199/month</p>
                </div>
              </div>

              <div className="flex w-full my-5">
                <div className="w-56 flex flex-col gap-0.5">
                  <p className="text-muted-foreground text-xs">
                    Next billing date
                  </p>
                  <h2 className="text-sm">December 1, 2026</h2>
                </div>
                <div className="w-56 flex flex-col gap-0.5">
                  <p className="text-muted-foreground text-xs">
                    Monthly allocation
                  </p>
                  <h2 className="text-sm">100 credits</h2>
                </div>
                <div className="w-56 flex flex-col gap-0.5">
                  <p className="text-muted-foreground text-xs">Renewal</p>
                  <h2 className="text-sm">Monthly · ₹199</h2>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 rounded-lg">
                  <CreditCard className="h-4 w-4" />
                  Manage Subscription
                </button>
                <button className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-accent h-9 px-4 py-2 rounded-lg text-muted-foreground hover:text-destructive">
                  <X className="h-4 w-4" />
                  Cancel Subscription
                </button>
              </div>
            </section>
            <section className=" flex-1 border-l pl-2 flex items-center">
              <div className=" w-full flex flex-col p-5 gap-5">
                <h2 className="text-lg">Monthly credit usage</h2>
                <div className="flex flex-col gap-2">
                  <div className="flex gap-1 items-end">
                    <h2 className="text-3xl">0</h2>
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      / 100 credits used
                    </span>
                  </div>
                  <Progress
                    value={20}
                    max={100}
                    className="w-full max-w-sm"
                  ></Progress>

                  <p className="text-muted-foreground text-xs">
                    Resets on Dec 1, 2026
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
  )
}

export default CurrentPlan