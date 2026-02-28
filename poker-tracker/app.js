// Poker Tournament Tracker - Main Application
class PokerTracker {
    constructor() {
        this.tournaments = [];
        this.currentSort = 'date-desc';
        this.init();
    }

    init() {
        this.loadTournaments();
        this.setupEventListeners();
        this.render();
    }

    // Load tournaments from localStorage
    loadTournaments() {
        const saved = localStorage.getItem('pokerTournaments');
        if (saved) {
            this.tournaments = JSON.parse(saved);
            // Convert date strings back to Date objects for sorting
            this.tournaments.forEach(t => {
                t.date = new Date(t.date);
            });
        }
    }

    // Save tournaments to localStorage
    saveTournaments() {
        // Convert Date objects to ISO strings for storage
        const toSave = this.tournaments.map(t => ({
            ...t,
            date: t.date.toISOString()
        }));
        localStorage.setItem('pokerTournaments', JSON.stringify(toSave));
        this.updateStats();
    }

    // Add a new tournament
    addTournament(tournament) {
        tournament.id = Date.now().toString();
        tournament.date = new Date(tournament.date);
        tournament.buyin = parseFloat(tournament.buyin) || 0;
        tournament.prize = parseFloat(tournament.prize) || 0;
        tournament.profit = tournament.prize - tournament.buyin;

        this.tournaments.push(tournament);
        this.saveTournaments();
        this.render();
    }

    // Update existing tournament
    updateTournament(id, updates) {
        const index = this.tournaments.findIndex(t => t.id === id);
        if (index !== -1) {
            updates.date = new Date(updates.date);
            updates.buyin = parseFloat(updates.buyin) || 0;
            updates.prize = parseFloat(updates.prize) || 0;
            updates.profit = updates.prize - updates.buyin;

            this.tournaments[index] = { ...this.tournaments[index], ...updates };
            this.saveTournaments();
            this.render();
        }
    }

    // Delete tournament
    deleteTournament(id) {
        if (confirm('Are you sure you want to delete this tournament?')) {
            this.tournaments = this.tournaments.filter(t => t.id !== id);
            this.saveTournaments();
            this.render();
        }
    }

    // Clear all tournaments
    clearAllTournaments() {
        if (this.tournaments.length === 0) {
            alert('No tournaments to clear.');
            return;
        }

        if (confirm('Are you sure you want to delete ALL tournaments? This cannot be undone.')) {
            this.tournaments = [];
            this.saveTournaments();
            this.render();
        }
    }

    // Sort tournaments based on current sort option
    getSortedTournaments() {
        const tournaments = [...this.tournaments];

        switch (this.currentSort) {
            case 'date-asc':
                return tournaments.sort((a, b) => a.date - b.date);
            case 'date-desc':
                return tournaments.sort((a, b) => b.date - a.date);
            case 'buyin-desc':
                return tournaments.sort((a, b) => b.buyin - a.buyin);
            case 'profit-desc':
                return tournaments.sort((a, b) => b.profit - a.profit);
            default:
                return tournaments.sort((a, b) => b.date - a.date);
        }
    }

    // Update statistics display
    updateStats() {
        const totalTournaments = this.tournaments.length;
        const totalBuyins = this.tournaments.reduce((sum, t) => sum + t.buyin, 0);
        const totalProfits = this.tournaments.reduce((sum, t) => sum + t.profit, 0);

        document.getElementById('total-tournaments').textContent = totalTournaments;
        document.getElementById('total-buyins').textContent = `$${totalBuyins.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('total-profits').textContent = `$${totalProfits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

        // Color code profit
        const profitElement = document.getElementById('total-profits');
        profitElement.className = 'stat-value';
        if (totalProfits > 0) {
            profitElement.style.color = 'var(--profit-color)';
        } else if (totalProfits < 0) {
            profitElement.style.color = 'var(--loss-color)';
        }
    }

    // Render tournament list
    render() {
        const listElement = document.getElementById('tournament-list');
        const sortedTournaments = this.getSortedTournaments();

        if (sortedTournaments.length === 0) {
            listElement.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <p>No tournaments recorded yet.</p>
                    <p>Add your first tournament above!</p>
                </div>
            `;
            return;
        }

        listElement.innerHTML = sortedTournaments.map(tournament => {
            const dateStr = tournament.date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            const profitClass = tournament.profit >= 0 ? 'profit' : 'loss';
            const profitText = tournament.profit >= 0 ?
                `+$${Math.abs(tournament.profit).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` :
                `-$${Math.abs(tournament.profit).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

            return `
                <div class="tournament-item ${profitClass}" data-id="${tournament.id}">
                    <div class="tournament-header">
                        <div class="tournament-name">${tournament.name || 'Unnamed Tournament'}</div>
                        <div class="tournament-date">${dateStr}</div>
                    </div>
                    <div class="tournament-details">
                        <div class="detail-item">
                            <div class="detail-label">Buy-in</div>
                            <div class="detail-value">$${tournament.buyin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Prize</div>
                            <div class="detail-value">$${tournament.prize.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Location</div>
                            <div class="detail-value">${tournament.location || 'N/A'}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Profit/Loss</div>
                            <div class="detail-value ${profitClass}-amount">${profitText}</div>
                        </div>
                    </div>
                    ${tournament.notes ? `<div class="tournament-notes">${tournament.notes}</div>` : ''}
                    <div class="tournament-actions">
                        <button class="action-btn edit" data-id="${tournament.id}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="action-btn delete" data-id="${tournament.id}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        // Re-attach event listeners to new elements
        this.attachItemEventListeners();
        this.updateStats();
    }

    // Setup event listeners
    setupEventListeners() {
        const form = document.getElementById('tournament-form');
        const editForm = document.getElementById('edit-form');
        const clearAllBtn = document.getElementById('clear-all');
        const sortSelect = document.getElementById('sort-by');
        const modal = document.getElementById('edit-modal');
        const closeModalButtons = document.querySelectorAll('.close-modal');

        // Add new tournament
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const tournament = {
                name: document.getElementById('tournament-name').value.trim(),
                date: document.getElementById('date').value,
                location: document.getElementById('location').value.trim(),
                buyin: document.getElementById('buyin').value,
                prize: document.getElementById('prize').value || '0',
                notes: document.getElementById('notes').value.trim()
            };

            this.addTournament(tournament);
            form.reset();

            // Reset date to today
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('date').value = today;

            // Show success feedback
            this.showFeedback('Tournament added successfully!', 'success');
        });

        // Clear all tournaments
        clearAllBtn.addEventListener('click', () => {
            this.clearAllTournaments();
        });

        // Sort change
        sortSelect.addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.render();
        });

        // Edit form submission
        editForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const id = document.getElementById('edit-id').value;
            const updates = {
                name: document.getElementById('edit-name').value.trim(),
                date: document.getElementById('edit-date').value,
                location: document.getElementById('edit-location').value.trim(),
                buyin: document.getElementById('edit-buyin').value,
                prize: document.getElementById('edit-prize').value || '0',
                notes: document.getElementById('edit-notes').value.trim()
            };

            this.updateTournament(id, updates);
            modal.classList.remove('show');

            this.showFeedback('Tournament updated successfully!', 'success');
        });

        // Close modal
        closeModalButtons.forEach(button => {
            button.addEventListener('click', () => {
                modal.classList.remove('show');
            });
        });

        // Close modal on outside click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    }

    // Attach event listeners to tournament items
    attachItemEventListeners() {
        // Edit buttons
        document.querySelectorAll('.action-btn.edit').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                this.openEditModal(id);
            });
        });

        // Delete buttons
        document.querySelectorAll('.action-btn.delete').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                this.deleteTournament(id);
            });
        });
    }

    // Open edit modal with tournament data
    openEditModal(id) {
        const tournament = this.tournaments.find(t => t.id === id);
        if (!tournament) return;

        const modal = document.getElementById('edit-modal');

        document.getElementById('edit-id').value = tournament.id;
        document.getElementById('edit-name').value = tournament.name || '';
        document.getElementById('edit-date').value = tournament.date.toISOString().split('T')[0];
        document.getElementById('edit-location').value = tournament.location || '';
        document.getElementById('edit-buyin').value = tournament.buyin;
        document.getElementById('edit-prize').value = tournament.prize;
        document.getElementById('edit-notes').value = tournament.notes || '';

        modal.classList.add('show');
    }

    // Show temporary feedback message
    showFeedback(message, type = 'info') {
        // Remove existing feedback
        const existingFeedback = document.querySelector('.feedback-message');
        if (existingFeedback) existingFeedback.remove();

        const feedback = document.createElement('div');
        feedback.className = `feedback-message feedback-${type}`;
        feedback.textContent = message;
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? 'var(--profit-color)' : 'var(--bg-card)'};
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            z-index: 1001;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            animation: slideDown 0.3s ease;
        `;

        document.body.appendChild(feedback);

        // Remove after 3 seconds
        setTimeout(() => {
            feedback.style.animation = 'slideUp 0.3s ease';
            setTimeout(() => feedback.remove(), 300);
        }, 3000);

        // Add CSS animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideDown {
                from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
                to { opacity: 1; transform: translateX(-50%) translateY(0); }
            }
            @keyframes slideUp {
                from { opacity: 1; transform: translateX(-50%) translateY(0); }
                to { opacity: 0; transform: translateX(-50%) translateY(-20px); }
            }
        `;
        document.head.appendChild(style);
        setTimeout(() => style.remove(), 3300);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.pokerTracker = new PokerTracker();
});