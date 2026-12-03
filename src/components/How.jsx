import React from 'react'
import { TbUserPlus, TbCalendarEvent, TbPodium, TbTrophy } from "react-icons/tb";

function How() {
  return (
    <section className='relative py-3'>
      <div className='max-w-7xl mx-auto px-6'>
                <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent mb-16"></div>

        {/* Section Header */}
        <div className='text-center mb-10'>
          <div className='text-3xl sm:text-4xl font-semibold text-white '>
            <h2 className='text-3xl sm:text:text-4xl fontsemibold text-rose-700 font-serif'>How Agora Works</h2>
            <p className='mt-4 text-black font-semibold max-w-2xl mx-auto'> Getting started is simple. Here's what your journey with AGORA looks like </p>
          </div>

          {/* Steps Grid */}
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mt-10 '>
            
            {/* Step-1 */}
            <div className='group h-[350px] [perspective:1000px]'>
              <div className='relative h-full w-full transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]'>
                {/* Front Side */}
                <div className='absolute inset-0 [backface-visibility:hidden] text-center border border-rose-400 bg-[#eedac0] backdrop-blur-md p-8 rounded-xl'>
                  <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500/10 mt-5">
                    <TbUserPlus className='text-3xl text-orange-500'/>
                  </div>
                  <span className='block text-sm font-semibold text-orange-500 mb-2'>01</span>
                  <h3 className='text-lg font-semibold text-rose-700 mb-2 '>Join the community</h3>
                  <p className='text-sm text-neutral-600'>Connect with like-minded individuals who enjoy discussion and debate.</p>
                </div>
                {/* Back Side */}
                <div className='absolute inset-0 h-full w-full rounded-xl bg-[#eedac0] border border-rose-600 p-8 text-center [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col items-center justify-center'>
                  <h3 className='text-lg font-semibold text-rose-700 mb-2'>More Details</h3>
                  <p className='text-sm text-neutral-600'>Start your journey by signing up and introducing yourself to the group.</p>
                </div>
              </div>
            </div>

            {/* Step-2 */}
            <div className='group h-[350px] [perspective:1000px]'>
              <div className='relative h-full w-full transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]'>
                <div className='absolute inset-0 [backface-visibility:hidden] text-center border border-rose-400 bg-[#eedac0] backdrop-blur-md p-8 rounded-xl'>
                  <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500/10 mt-5">
                    <TbCalendarEvent className='text-3xl text-orange-500'/>
                  </div>
                  <span className='block text-sm font-semibold text-orange-500 mb-2'>02</span>
                  <h3 className='text-lg font-semibold text-rose-700 mb-2 '>Attend Sessions</h3>
                  <p className='text-sm text-neutral-600'>Take part in regular debates, discussions, and learning sessions.</p>
                </div>
                <div className='absolute inset-0 h-full w-full rounded-xl bg-[#eedac0] border border-rose-600 p-8 text-center [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col items-center justify-center'>
                  <h3 className='text-lg font-semibold text-rose-700 mb-2'>Schedules</h3>
                  <p className='text-sm text-neutral-600'>Check our calendar for upcoming live events and workshops.</p>
                </div>
              </div>
            </div>

            {/* Step-3 */}
            <div className='group h-[350px] [perspective:1000px]'>
              <div className='relative h-full w-full transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]'>
                <div className='absolute inset-0 [backface-visibility:hidden] text-center border border-rose-400 bg-[#eedac0] backdrop-blur-md p-8 rounded-xl'>
                  <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500/10 mt-5">
                    <TbPodium className='text-3xl text-orange-500'/>
                  </div>
                  <span className='block text-sm font-semibold text-orange-500 mb-2'>03</span>
                  <h3 className='text-lg font-semibold text-rose-700 mb-2 '>Participate in Debates</h3>
                  <p className='text-sm text-neutral-600'>Step into structured debates and express ideas with clarity and confidence.</p>
                </div>
                <div className='absolute inset-0 h-full w-full rounded-xl bg-[#eedac0] border border-rose-600 p-8 text-center [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col items-center justify-center'>
                  <h3 className='text-lg font-semibold text-rose-700 mb-2'>Get Involved</h3>
                  <p className='text-sm text-neutral-600'>Sign up for topics that interest you and showcase your logic.</p>
                </div>
              </div>
            </div>

            {/* Step-4 */}
            <div className='group h-[350px] [perspective:1000px]'>
              <div className='relative h-full w-full transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]'>
                <div className='absolute inset-0 [backface-visibility:hidden] text-center border border-rose-400 bg-[#eedac0] backdrop-blur-md p-8 rounded-xl'>
                  <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500/10 mt-5">
                    <TbTrophy className='text-3xl text-orange-500'/>
                  </div>
                  <span className='block text-sm font-semibold text-orange-500 mb-2'>04</span>
                  <h3 className='text-lg font-semibold text-rose-700 mb-2 '>Grow & Compete</h3>
                  <p className='text-sm text-neutral-600'>Improve your skills and represent AGORA in competitive platforms.</p>
                </div>
                <div className='absolute inset-0 h-full w-full rounded-xl bg-[#eedac0] border border-rose-600 p-8 text-center [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col items-center justify-center'>
                  <h3 className='text-lg font-semibold text-rose-700 mb-2'>Excellence</h3>
                  <p className='text-sm text-neutral-600'>Earn badges and rewards for your contributions and wins.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}

export default How