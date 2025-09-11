document.querySelectorAll(".feature-card").forEach(card => {
	card.addEventListener("click", function () {
		alert(
			"Feature coming soon: " +
				this.querySelector(".feature-title").textContent,
		)
	})
})

// Sidebar navigation
document.querySelectorAll(".sidebar-item").forEach(item => {
	item.addEventListener("click", function (e) {
		e.preventDefault()
		document
			.querySelectorAll(".sidebar-item")
			.forEach(i => i.classList.remove("active"))
		this.classList.add("active")
	})
})

// Animate streak counter on load
window.addEventListener("load", function () {
	const streakNumber = document.querySelector(".streak-number")
	let count = 0
	const target = 15
	const increment = target / 30

	const timer = setInterval(() => {
		count += increment
		if (count >= target) {
			count = target
			clearInterval(timer)
		}
		streakNumber.textContent = Math.floor(count)
	}, 50)
})
