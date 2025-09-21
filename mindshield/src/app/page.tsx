export default async function Home() {
	return (
		<div className="min-h-screen bg-slate-50 text-slate-800">
			{/* Header */}
			<header className="bg-sky-300 border-b border-slate-200 px-8 h-[70px] flex items-center justify-between sticky top-0 z-50">
				<div className="flex items-center gap-2 text-2xl font-bold text-white">
					<span className="text-3xl">❄</span> MindShield
				</div>
				<nav className="flex gap-8">
					<a
						href="/"
						className="text-white font-medium hover:text-black transition"
					>
						Home
					</a>
					<a
						href="/features"
						className="text-white font-medium hover:text-black transition"
					>
						Features
					</a>
					<a
						href="/testimonials"
						className="text-white font-medium hover:text-black transition"
					>
						Testimonials
					</a>
				</nav>
				<div className="flex gap-4">
					<a
						href="/login"
						className="px-4 py-2 rounded bg-blue-100 text-black border border-slate-300 font-medium hover:bg-blue-200 transition"
					>
						Login
					</a>
					<a
						href="/signup"
						className="px-4 py-2 rounded bg-cyan-100 text-slate-900 font-medium hover:bg-cyan-200 transition"
					>
						Sign Up
					</a>
				</div>
			</header>

			{/* Sidebar */}
			<aside className="fixed left-0 top-[70px] w-60 h-[calc(100vh-70px)] bg-white border-r border-slate-200 py-6 flex flex-col">
				<a
					href="/dashboard"
					className="flex items-center gap-3 px-6 py-3 text-blue-600 font-medium bg-blue-50 border-r-4 border-blue-500 rounded-r-lg mb-1"
				>
					<span>🏠</span> Student Dashboard
				</a>
				<a
					href="/screening-tests"
					className="sidebar-item px-6 py-3 flex items-center gap-3 text-slate-500 font-medium hover:bg-slate-100 hover:text-blue-600 rounded-r-lg mb-1"
				>
					<span>📋</span> Screening Tests
				</a>
				<a
					href="/ai-chatbot"
					className="sidebar-item px-6 py-3 flex items-center gap-3 text-slate-500 font-medium hover:bg-slate-100 hover:text-blue-600 rounded-r-lg mb-1"
				>
					<span>🤖</span> AI Chatbot
				</a>
				<a
					href="/peer-support"
					className="sidebar-item px-6 py-3 flex items-center gap-3 text-slate-500 font-medium hover:bg-slate-100 hover:text-blue-600 rounded-r-lg mb-1"
				>
					<span>👥</span> Peer Support
				</a>
				<a
					href="/gamification-habits"
					className="sidebar-item px-6 py-3 flex items-center gap-3 text-slate-500 font-medium hover:bg-slate-100 hover:text-blue-600 rounded-r-lg mb-1"
				>
					<span>📊</span> Gamification & Habits
				</a>
				<a
					href="/resource-hub"
					className="sidebar-item px-6 py-3 flex items-center gap-3 text-slate-500 font-medium hover:bg-slate-100 hover:text-blue-600 rounded-r-lg mb-1"
				>
					<span>📚</span> Resource Hub
				</a>
				<a
					href="/logout"
					className="mt-auto mx-4 mb-2 bg-red-500 text-white py-3 rounded-lg text-center font-medium hover:bg-red-600 transition"
				>
					<span>⬅</span> Logout
				</a>
			</aside>

			{/* Main Content */}
			<main className="ml-60 px-8 py-8 min-h-[calc(100vh-70px)]">
				<section className="mb-8">
					<h1 className="text-4xl font-extrabold text-slate-900 mb-2">
						Welcome, WellnessSeeker!
					</h1>
					<p className="text-lg text-slate-500">
						Your personalized journey to mental well-being begins here.
					</p>
				</section>

                <section>
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">
                        Quick Access
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-12">
                        <a href="/screening-tests" className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition cursor-pointer flex flex-col items-center">
                            <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-2xl bg-blue-100 text-blue-600">
                                🩺
                            </div>
                            <h3 className="font-semibold text-lg mb-1" >Screening Tests</h3>
                            <p className="text-slate-500 text-sm text-center">
                                Assess your mental well-being with quick tests.
                            </p>
                        </a>
                        <a href="/ai-chatbot" className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition cursor-pointer flex flex-col items-center">
                            <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-2xl bg-indigo-100 text-indigo-600">
                                🧠
                            </div>
                            <h3 className="font-semibold text-lg mb-1">AI Chatbot</h3>
                            <p className="text-slate-500 text-sm text-center">
                                Get instant support and guidance from our AI.
                            </p>
                        </a>
                        <a href="/peer-support" className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition cursor-pointer flex flex-col items-center">
                            <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-2xl bg-green-100 text-green-600">
                                💚
                            </div>
                            <h3 className="font-semibold text-lg mb-1">Buddy Support</h3>
                            <p className="text-slate-500 text-sm text-center">
                                Connect anonymously with peers for mutual support.
                            </p>
                        </a>
                        <a href="/gamification-habits" className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition cursor-pointer flex flex-col items-center">
                            <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-2xl bg-yellow-100 text-yellow-600">
                                🎯
                            </div>
                            <h3 className="font-semibold text-lg mb-1">Habit Tracker</h3>
                            <p className="text-slate-500 text-sm text-center">
                                Build positive habits and track your progress.
                            </p>
                        </a>
                        <a href="/gamification-habits" className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition cursor-pointer flex flex-col items-center">
                            <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-2xl bg-pink-100 text-pink-600">
                                ⭐
                            </div>
                            <h3 className="font-semibold text-lg mb-1">
                                Gamification Progress
                            </h3>
                            <p className="text-slate-500 text-sm text-center">
                                View your points, streaks, and collected badges.
                            </p>
                        </a>
                    </div>
                </section>

				<section>
					<h2 className="text-2xl font-bold text-slate-900 mb-6">
						Your Wellness Journey
					</h2>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
						<div className="bg-white rounded-xl p-6 border border-slate-200">
							<div className="flex items-center gap-3 mb-4">
								<h3 className="font-semibold text-lg">Wellness Streaks</h3>
								<span className="text-2xl text-yellow-500">🔥</span>
							</div>
							<div className="flex items-baseline gap-2">
								<span className="text-4xl font-bold text-slate-900">15</span>
								<span className="text-slate-500">Days</span>
							</div>
							<div className="text-slate-500 text-sm mt-2">
								Days of consecutive engagement
								<br />
								Longest streak: 25 days
							</div>
						</div>
						<div className="bg-white rounded-xl p-6 border border-slate-200 flex flex-col items-center">
							<div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-300 to-blue-500 flex items-center justify-center text-white text-3xl mb-4">
								🧭
							</div>
							<h3 className="font-semibold text-lg mb-1">Mind Explorer</h3>
							<p className="text-blue-600 text-sm">
								Achieved by exploring 5 resources
							</p>
						</div>
					</div>
				</section>

				<section className="mt-8">
					<div className="flex items-center gap-2 mb-2">
						<span className="text-yellow-400 text-2xl">💡</span>
						<h3 className="font-semibold text-lg text-slate-900">
							Daily Encouragement
						</h3>
					</div>
					<div className="bg-slate-50 border-l-4 border-sky-400 p-4 rounded-r-lg italic text-slate-600 mb-1">
						"The mind is everything. What you think you become."
					</div>
					<div className="text-slate-500 text-right text-sm">- Buddha</div>
				</section>
			</main>

			{/* Footer */}
			<footer className="ml-60 bg-white border-t border-slate-200 px-8 py-6 flex justify-between items-center">
				<div className="flex gap-8">
					<a
						href="/quick-links"
						className="text-slate-500 text-sm hover:text-blue-600"
					>
						Quick Links
					</a>
					<a
						href="/support"
						className="text-slate-500 text-sm hover:text-blue-600"
					>
						Support
					</a>
					<a
						href="/legal"
						className="text-slate-500 text-sm hover:text-blue-600"
					>
						Legal
					</a>
				</div>
				<div className="flex gap-4">
					<a
						href="/about"
						className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-900 hover:text-white transition"
					>
						📘
					</a>
					<a
						href="/blog"
						className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-900 hover:text-white transition"
					>
						🐦
					</a>
					<a
						href="/gallery"
						className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-900 hover:text-white transition"
					>
						📷
					</a>
					<a
						href="/contact"
						className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-900 hover:text-white transition"
					>
						💼
					</a>
				</div>
			</footer>
		</div>
	);
}
