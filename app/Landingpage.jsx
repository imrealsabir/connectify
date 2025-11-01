import Link from 'next/link'
import React from 'react'
import Image from 'next/image'

const main = () => {
  return (
    <>
    <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                <div className="flex items-center space-x-12">
                    <Link href="/" className="text-xl font-semibold tracking-tight">
                        <span className="text-gray-900">CONNECTIFY</span>
                    </Link>
                    <div className="hidden md:flex items-center space-x-8">
                        <Link href="#features" className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200">Features</Link>
                        <Link href="#how-it-works" className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200">How It Works</Link>
                        <Link href="#for-brands" className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200">For Brands</Link>
                        <Link href="#for-creators" className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200">For Creators</Link>
                    </div>
                </div>
                <div className="flex items-center space-x-4">
                    <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200">Sign In</Link>
                    <Link href="/brand-signup" className="px-4 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800 transition-all duration-200">Signup as Brand</Link>
                    <Link href="/creator-signup" className="px-4 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800 transition-all duration-200">Signup as Creator</Link>
                </div>
            </div>
        </div>
    </nav>

    {/* Hero Section */}
    <section id='hero' className="pt-32 pb-20 px-6 lg:px-8 bg-linear-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-8">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-full text-sm animate-fadeIn">
                        {/* <i data-lucide="sparkles" className="w-4 h-4"></i> */}
                        <Image src="/images/sparkles.svg" alt='sparkles' width={14} height={14}></Image>
                         
                         
                        <span className="text-gray-700">The Creator-Brand Marketplace</span>
                    </div>
                    <h1 className="text-black text-5xl lg:text-6xl font-semibold tracking-tight leading-none animate-fadeIn delay-100">
                        Connect.<br/>Collaborate.<br/>Create Impact.
                    </h1>
                    <p className="text-lg text-gray-600 leading-relaxed animate-fadeIn delay-200">
                        Connectify bridges brands and content creators with powerful tools for discovery, campaign management, secure payments, and performance analytics—all in one seamless platform.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 animate-fadeIn delay-300">
                        <a href="/signup" className="px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium text-center">
                            I'm a Brand
                        </a>
                        <a href="signup/creator-signup" className="px-6 py-3 border border-gray-300 rounded-lg text-black hover:border-gray-400 hover:bg-gray-50 transition-all duration-200 font-medium text-center">
                            I'm a Creator
                        </a>
                    </div>
                    <div className="flex items-center space-x-8 pt-4 animate-fadeIn delay-400">
                        <div>
                            <div className="text-black text-2xl font-semibold">10K+</div>
                            <div className="text-sm text-gray-600">Creators</div>
                        </div>
                        <div className="h-12 w-px bg-gray-200"></div>
                        <div>
                            <div className="text-black text-2xl font-semibold">5K+</div>
                            <div className="text-sm text-gray-600">Brands</div>
                        </div>
                        <div className="h-12 w-px bg-gray-200"></div>
                        <div>
                            <div className="text-black text-2xl font-semibold">50K+</div>
                            <div className="text-sm text-gray-600">Campaigns</div>
                        </div>
                    </div>
                </div>
                <div className="relative animate-fadeIn delay-500">
                    <div className="aspect-square rounded-2xl bg-linear-to-br from-gray-100 to-gray-200 overflow-hidden">
                        
                        <Image src="/images/hero.jpeg" alt="Collaboration" width={500} height={500} className='w-full h-full object-cover' />
                    </div>
                    <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-lg p-4 border border-gray-200 animate-scaleIn delay-600">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                                {/* <i data-lucide="check" className="w-5 h-5 text-green-600">✓</i> */}
                                <Image src="/images/check.svg" alt='check' width={18} height={18}></Image>
                            </div>
                            <div>
                                <div className="text-black text-sm font-medium">Campaign Approved</div>
                                <div className="text-xs text-gray-500">2 minutes ago</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    {/* <!-- Features Section --> */}
    <section id="features" className="text-black py-20 px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-4 mb-16">
                <h2 className="text-4xl font-semibold tracking-tight">Everything You Need to Succeed</h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">Powerful features designed for seamless creator-brand collaboration</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                        {/* <i data-lucide="search" className="w-6 h-6 text-blue-600"></i> */}
                        <Image src="/images/search.svg" alt='search' width={24} height={24}></Image>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Advanced Creator Discovery</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">Smart search with filters for niche, platform, audience size, demographics, engagement rates, and location.</p>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                        {/* <i data-lucide="target" className="w-6 h-6 text-purple-600"></i> */}
                        <Image src="/images/goal.svg" alt='goal' width={24} height={24}></Image>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Campaign Management</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">Create detailed briefs, track progress, manage content submissions, and approve deliverables from one dashboard.</p>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                        {/* <i data-lucide="message-circle" className="w-6 h-6 text-green-600"></i> */}
                        <Image src="/images/message-circle.svg" alt='goal' width={24} height={24}></Image>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Real-Time Chat</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">Built-in messaging system for direct communication with instant notifications for updates and responses.</p>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                        {/* <i data-lucide="shield-check" className="w-6 h-6 text-orange-600"></i> */}
                        <Image src="/images/shield-check.svg" alt='goal' width={24} height={24}></Image>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Secure Transactions</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">Protected payment workflow ensuring safe and transparent transactions between all parties.</p>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300">
                    <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
                        {/* <i data-lucide="bar-chart-3" className="w-6 h-6 text-pink-600"></i> */}
                        <Image src="/images/chart-column.svg" alt='goal' width={24} height={24}></Image>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Analytics & Reporting</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">Comprehensive dashboards tracking campaign performance, engagement metrics, and ROI calculations.</p>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300">
                    <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                        {/* <i data-lucide="star" className="w-6 h-6 text-yellow-600"></i> */}
                        <Image src="/images/star.svg" alt='goal' width={24} height={24}></Image>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Reviews & Ratings</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">Two-way rating system building trust and credibility for both creators and brands.</p>
                </div>
            </div>
        </div>
    </section>

  {/* <!-- How It Works --> */}
    <section id="how-it-works" className="text-black py-20 px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-4 mb-16">
                <h2 className="text-4xl font-semibold tracking-tight">How Connectify Works</h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">Simple steps to successful collaborations</p>
            </div>
            <div className="grid md:grid-cols-4 gap-8">
                <div className="text-center">
                    <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-semibold mx-auto mb-4">1</div>
                    <h3 className="text-lg font-semibold mb-2">Create Profile</h3>
                    <p className="text-sm text-gray-600">Sign up and build your brand or creator profile with portfolio and services</p>
                </div>
                <div className="text-center">
                    <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-semibold mx-auto mb-4">2</div>
                    <h3 className="text-lg font-semibold mb-2">Discover & Connect</h3>
                    <p className="text-sm text-gray-600">Use advanced search to find perfect matches or browse available campaigns</p>
                </div>
                <div className="text-center">
                    <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-semibold mx-auto mb-4">3</div>
                    <h3 className="text-lg font-semibold mb-2">Collaborate</h3>
                    <p className="text-sm text-gray-600">Manage campaigns, submit content, communicate, and track progress</p>
                </div>
                <div className="text-center">
                    <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-semibold mx-auto mb-4">4</div>
                    <h3 className="text-lg font-semibold mb-2">Grow Together</h3>
                    <p className="text-sm text-gray-600">Analyze results, exchange reviews, and build long-term partnerships</p>
                </div>
            </div>
        </div>
    </section>

     {/* <!-- For Brands --> */}
    <section id="for-brands" className="text-black py-20 px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div>
                    <h2 className="text-4xl font-semibold tracking-tight mb-6">Built for Brands</h2>
                    <p className="text-lg text-gray-600 mb-8">Find the perfect creators for your campaigns with intelligent matching and comprehensive management tools.</p>
                    <div className="space-y-6">
                        <div className="flex items-start space-x-4">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                                {/* <i data-lucide="users" className="w-5 h-5 text-blue-600"></i> */}
                                <Image src="/images/users.svg" alt='users' width={18} height={18}></Image>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-1">Smart Creator Matching</h3>
                                <p className="text-sm text-gray-600">AI-powered recommendations based on your campaign goals and audience</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4">
                            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center shrink-0">
                                {/* <i data-lucide="trending-up" className="w-5 h-5 text-purple-600"></i> */}
                                <Image src="/images/trending-up.svg" alt='trending-up' width={18} height={18}></Image>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-1">Performance Tracking</h3>
                                <p className="text-sm text-gray-600">Monitor campaign metrics and ROI with detailed analytics dashboards</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4">
                            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
                                {/* <i data-lucide="check-circle" className="w-5 h-5 text-green-600"></i> */}
                                <Image src="/images/circle-check-big.svg" alt='circle-check' width={18} height={18}></Image>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-1">Streamlined Workflow</h3>
                                <p className="text-sm text-gray-600">Manage briefs, approvals, and payments all in one centralized platform</p>
                            </div>
                        </div>
                    </div>
                    <Link href="/signup" className="inline-block mt-8 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium">
                        Start as a Brand
                    </Link>
                </div>
                <div className="relative">
                    {/* <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop" alt="Brands" class="rounded-2xl shadow-2xl"> */}
                    <Image src="/images/for-brands.jpeg" alt='forbrands' width={748} height={561} className='rounded-2xl shadow-2xl'></Image>
                </div>
            </div>
        </div>
    </section>

    {/* <!-- For Creators --> */}
    <section id="for-creators" className="text-black py-20 px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="order-2 lg:order-1 relative">
                    {/* <img src="https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&h=600&fit=crop" alt="Creators" className="rounded-2xl shadow-2xl"> */}
                    <Image src="/images/for-creators.jpeg" alt='for-creaators' width={748} height={561} className="rounded-2xl shadow-2xl"></Image>
                </div>
                <div className="order-1 lg:order-2">
                    <h2 className="text-4xl font-semibold tracking-tight mb-6">Empowering Creators</h2>
                    <p className="text-lg text-gray-600 mb-8">Showcase your work, connect with top brands, and grow your creator business with professional tools.</p>
                    <div className="space-y-6">
                        <div className="flex items-start space-x-4">
                            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center shrink-0">
                                {/* <i data-lucide="briefcase" className="w-5 h-5 text-orange-600"></i> */}
                                <Image src="/images/briefcase.svg" alt='briefcase' width={18} height={18}></Image>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-1">Professional Portfolio</h3>
                                <p className="text-sm text-gray-600">Display your best work, metrics, and services to attract premium brands</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4">
                            <div className="w-8 h-8 bg-pink-100 rounded-lg flex items-center justify-center shrink-0">
                                {/* <i data-lucide="dollar-sign" className="w-5 h-5 text-pink-600"></i> */}
                                <Image src="/images/dollar-sign.svg" alt='dollar-sign' width={18} height={18}></Image>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-1">Fair Pricing & Payments</h3>
                                <p className="text-sm text-gray-600">Set your rates and receive secure payments for completed work</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4">
                            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center shrink-0">
                                {/* <i data-lucide="zap" className="w-5 h-5 text-yellow-600"></i> */}
                                <Image src="/images/zap.svg" alt='zap' width={18} height={18}></Image>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-1">Campaign Opportunities</h3>
                                <p className="text-sm text-gray-600">Browse and apply to campaigns that match your niche and audience</p>
                            </div>
                        </div>
                    </div>
                    <Link href="/signup" className="inline-block mt-8 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium">
                        Join as a Creator
                    </Link>
                </div>
            </div>
        </div>
    </section>

    {/* <!-- CTA Section --> */}
    <section className="py-20 px-6 lg:px-8 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-semibold tracking-tight mb-6">Ready to Transform Your Collaborations?</h2>
            <p className="text-lg text-gray-300 mb-8">Join thousands of brands and creators already using Connectify</p>
            <Link href="/signup" className="inline-block px-8 py-4 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-all duration-200 font-medium text-lg">
                Get Started Free
            </Link>
        </div>
    </section>

    {/* <!-- Footer --> */}
    <footer className="text-black bg-white border-t border-gray-200 py-12 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8">
                <div>
                    <div className="text-xl font-semibold tracking-tight mb-4">CONNECTIFY</div>
                    <p className="text-sm text-gray-600">Connecting brands with creators for impactful collaborations.</p>
                </div>
                <div>
                    <h3 className="font-semibold mb-4">Product</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                        <li><a href="#" className="hover:text-gray-900">Features</a></li>
                        <li><a href="#" className="hover:text-gray-900">Pricing</a></li>
                        <li><a href="#" className="hover:text-gray-900">Security</a></li>
                    </ul>
                </div>
                <div>
                    <h3 className="font-semibold mb-4">Company</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                        <li><a href="#" className="hover:text-gray-900">About</a></li>
                        <li><a href="#" className="hover:text-gray-900">Blog</a></li>
                        <li><a href="#" className="hover:text-gray-900">Careers</a></li>
                    </ul>
                </div>
                <div>
                    <h3 className="font-semibold mb-4">Legal</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                        <li><a href="#" className="hover:text-gray-900">Privacy</a></li>
                        <li><a href="#" className="hover:text-gray-900">Terms</a></li>
                        <li><a href="#" className="hover:text-gray-900">Contact</a></li>
                    </ul>
                </div>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
                © 2025 Connectify. All rights reserved.
            </div>
        </div>
    </footer>

    </>
  )
}

export default main
