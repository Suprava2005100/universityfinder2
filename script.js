class UniversityFinder {
    constructor() {
        // Use HTTPS instead of HTTP
        this.apiUrl = "https://universities.hipolabs.com/search";
        this.universities = [];
        this.filteredUniversities = [];
        this.currentFilter = 'all';
        this.sampleData = this.getSampleData();
        
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        this.countryInput = document.getElementById('countryInput');
        this.stateSelect = document.getElementById('stateSelect');
        this.searchBtn = document.getElementById('searchBtn');
        this.filtersContainer = document.getElementById('filtersContainer');
        this.resultsCount = document.getElementById('resultsCount');
        this.loadingContainer = document.getElementById('loadingContainer');
        this.errorContainer = document.getElementById('errorContainer');
        this.universityGrid = document.getElementById('universityGrid');
        this.noResults = document.getElementById('noResults');
    }

    bindEvents() {
        this.searchBtn.addEventListener('click', () => this.handleSearch());
        this.countryInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });
        
        // Filter buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('filter-btn')) {
                this.handleFilterClick(e.target);
            }
        });

        // State filter
        this.stateSelect.addEventListener('change', () => {
            if (this.universities.length > 0) {
                this.applyFilters();
            }
        });

        // Add input animation
        this.countryInput.addEventListener('input', (e) => {
            if (e.target.value.length > 0) {
                e.target.style.transform = 'scale(1.02)';
            } else {
                e.target.style.transform = 'scale(1)';
            }
        });
    }

    clearStateFilter() {
        this.stateSelect.innerHTML = '<option value="">All States/Provinces</option>';
    }

    async handleSearch() {
        const country = this.countryInput.value.trim();
        if (!country) {
            this.showError('Please enter a country name');
            this.animateSearchButton('error');
            return;
        }

        this.showLoading(true);
        this.clearError();
        this.clearStateFilter();
        this.animateSearchButton('loading');
        
        try {
            let universities = await this.fetchUniversities(country);
            
            // If API fails, use sample data
            if (universities.length === 0) {
                universities = this.getUniversitiesFromSample(country);
                
                if (universities.length === 0) {
                    this.showError(`No universities found for "${country}". Please check the country name and try again.`);
                    this.filtersContainer.style.display = 'none';
                    this.animateSearchButton('error');
                    return;
                } else {
                    this.showSuccessMessage(`Using sample data for ${country} (API unavailable)`);
                }
            } else {
                this.showSuccessMessage(`Found ${universities.length} universities in ${country}!`);
            }
            
            this.universities = universities;
            this.populateStateFilter(universities);
            this.applyFilters();
            this.filtersContainer.style.display = 'flex';
            this.animateSearchButton('success');
            
        } catch (error) {
            console.error('Search error:', error);
            this.animateSearchButton('error');
            
            // Try using sample data as fallback
            const universities = this.getUniversitiesFromSample(country);
            if (universities.length > 0) {
                this.universities = universities;
                this.populateStateFilter(universities);
                this.applyFilters();
                this.filtersContainer.style.display = 'flex';
                this.showSuccessMessage(`Using sample data for ${country} (API unavailable)`);
            } else {
                if (error.response?.status === 404) {
                    this.showError(`No universities found for "${country}". Please check the country name.`);
                } else if (error.code === 'NETWORK_ERROR' || !navigator.onLine) {
                    this.showError('Please check your internet connection and try again.');
                } else if (error.message && error.message.includes('CORS')) {
                    this.showError('Unable to fetch data due to security restrictions. Try using a different browser or check if the API is available.');
                } else {
                    this.showError('Unable to fetch universities. The service might be temporarily unavailable. Please try again later.');
                }
                this.filtersContainer.style.display = 'none';
            }
        } finally {
            this.showLoading(false);
        }
    }

    animateSearchButton(type) {
        const btn = this.searchBtn;
        btn.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            if (type === 'success') {
                btn.style.background = 'linear-gradient(135deg, #00b894, #00a085)';
                btn.innerHTML = '✅ Success!';
            } else if (type === 'error') {
                btn.style.background = 'linear-gradient(135deg, #e17055, #d63031)';
                btn.innerHTML = '❌ Error';
            } else if (type === 'loading') {
                btn.style.background = 'linear-gradient(135deg, #fdcb6e, #e17055)';
                btn.innerHTML = '🔄 Searching...';
            }
            
            btn.style.transform = 'scale(1)';
            
            if (type !== 'loading') {
                setTimeout(() => {
                    btn.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
                    btn.innerHTML = '🔍 Search';
                }, 2000);
            }
        }, 100);
    }

    showSuccessMessage(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.innerHTML = `✅ ${message}`;
        
        this.errorContainer.appendChild(successDiv);
        this.errorContainer.style.display = 'block';
        
        setTimeout(() => {
            successDiv.remove();
            if (!this.errorContainer.children.length) {
                this.errorContainer.style.display = 'none';
            }
        }, 3000);
    }

    async fetchUniversities(country) {
        try {
            // Try with country parameter first
            const response = await fetch(`${this.apiUrl}?country=${encodeURIComponent(country)}`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data && data.length > 0) {
                return data;
            }
            
            return [];
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    getSampleData() {
        return {
            "India": [
                {
                    "name": "Indian Institute of Technology Bombay",
                    "country": "India",
                    "state-province": "Maharashtra",
                    "domains": ["iitb.ac.in"],
                    "web_pages": ["http://www.iitb.ac.in/"]
                },
                {
                    "name": "University of Delhi",
                    "country": "India",
                    "state-province": "Delhi",
                    "domains": ["du.ac.in"],
                    "web_pages": ["http://www.du.ac.in/"]
                },
                {
                    "name": "Indian Institute of Science",
                    "country": "India",
                    "state-province": "Karnataka",
                    "domains": ["iisc.ac.in"],
                    "web_pages": ["http://www.iisc.ac.in/"]
                },
                {
                    "name": "Indian Institute of Technology Delhi",
                    "country": "India",
                    "state-province": "Delhi",
                    "domains": ["iitd.ac.in"],
                    "web_pages": ["http://www.iitd.ac.in/"]
                },
                {
                    "name": "Indian Institute of Technology Madras",
                    "country": "India",
                    "state-province": "Tamil Nadu",
                    "domains": ["iitm.ac.in"],
                    "web_pages": ["http://www.iitm.ac.in/"]
                }
            ],
            "United States": [
                {
                    "name": "Harvard University",
                    "country": "United States",
                    "state-province": "Massachusetts",
                    "domains": ["harvard.edu"],
                    "web_pages": ["http://www.harvard.edu/"]
                },
                {
                    "name": "Stanford University",
                    "country": "United States",
                    "state-province": "California",
                    "domains": ["stanford.edu"],
                    "web_pages": ["http://www.stanford.edu/"]
                },
                {
                    "name": "Massachusetts Institute of Technology",
                    "country": "United States",
                    "state-province": "Massachusetts",
                    "domains": ["mit.edu"],
                    "web_pages": ["http://web.mit.edu/"]
                },
                {
                    "name": "University of California, Berkeley",
                    "country": "United States",
                    "state-province": "California",
                    "domains": ["berkeley.edu"],
                    "web_pages": ["http://www.berkeley.edu/"]
                },
                {
                    "name": "California Institute of Technology",
                    "country": "United States",
                    "state-province": "California",
                    "domains": ["caltech.edu"],
                    "web_pages": ["http://www.caltech.edu/"]
                }
            ],
            "United Kingdom": [
                {
                    "name": "University of Oxford",
                    "country": "United Kingdom",
                    "state-province": null,
                    "domains": ["ox.ac.uk"],
                    "web_pages": ["http://www.ox.ac.uk/"]
                },
                {
                    "name": "University of Cambridge",
                    "country": "United Kingdom",
                    "state-province": null,
                    "domains": ["cam.ac.uk"],
                    "web_pages": ["http://www.cam.ac.uk/"]
                },
                {
                    "name": "Imperial College London",
                    "country": "United Kingdom",
                    "state-province": null,
                    "domains": ["imperial.ac.uk"],
                    "web_pages": ["http://www.imperial.ac.uk/"]
                },
                {
                    "name": "University College London",
                    "country": "United Kingdom",
                    "state-province": null,
                    "domains": ["ucl.ac.uk"],
                    "web_pages": ["http://www.ucl.ac.uk/"]
                },
                {
                    "name": "London School of Economics and Political Science",
                    "country": "United Kingdom",
                    "state-province": null,
                    "domains": ["lse.ac.uk"],
                    "web_pages": ["http://www.lse.ac.uk/"]
                }
            ],
            "Canada": [
                {
                    "name": "University of Toronto",
                    "country": "Canada",
                    "state-province": "Ontario",
                    "domains": ["utoronto.ca"],
                    "web_pages": ["http://www.utoronto.ca/"]
                },
                {
                    "name": "University of British Columbia",
                    "country": "Canada",
                    "state-province": "British Columbia",
                    "domains": ["ubc.ca"],
                    "web_pages": ["http://www.ubc.ca/"]
                },
                {
                    "name": "McGill University",
                    "country": "Canada",
                    "state-province": "Quebec",
                    "domains": ["mcgill.ca"],
                    "web_pages": ["http://www.mcgill.ca/"]
                },
                {
                    "name": "University of Montreal",
                    "country": "Canada",
                    "state-province": "Quebec",
                    "domains": ["umontreal.ca"],
                    "web_pages": ["http://www.umontreal.ca/"]
                },
                {
                    "name": "University of Alberta",
                    "country": "Canada",
                    "state-province": "Alberta",
                    "domains": ["ualberta.ca"],
                    "web_pages": ["http://www.ualberta.ca/"]
                }
            ],
            "Australia": [
                {
                    "name": "University of Melbourne",
                    "country": "Australia",
                    "state-province": "Victoria",
                    "domains": ["unimelb.edu.au"],
                    "web_pages": ["http://www.unimelb.edu.au/"]
                },
                {
                    "name": "Australian National University",
                    "country": "Australia",
                    "state-province": "Australian Capital Territory",
                    "domains": ["anu.edu.au"],
                    "web_pages": ["http://www.anu.edu.au/"]
                },
                {
                    "name": "University of Sydney",
                    "country": "Australia",
                    "state-province": "New South Wales",
                    "domains": ["sydney.edu.au"],
                    "web_pages": ["http://sydney.edu.au/"]
                },
                {
                    "name": "University of Queensland",
                    "country": "Australia",
                    "state-province": "Queensland",
                    "domains": ["uq.edu.au"],
                    "web_pages": ["http://www.uq.edu.au/"]
                },
                {
                    "name": "University of New South Wales",
                    "country": "Australia",
                    "state-province": "New South Wales",
                    "domains": ["unsw.edu.au"],
                    "web_pages": ["http://www.unsw.edu.au/"]
                }
            ]
        };
    }

    getUniversitiesFromSample(country) {
        const normalizedCountry = country.toLowerCase();
        for (const sampleCountry in this.sampleData) {
            if (sampleCountry.toLowerCase() === normalizedCountry) {
                return this.sampleData[sampleCountry];
            }
        }
        return [];
    }

    populateStateFilter(universities) {
        this.clearStateFilter();

        const states = [...new Set(universities
            .map(uni => uni['state-province'])
            .filter(state => state && state.trim() !== '')
            .sort()
        )];

        if (states.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'No state data available';
            option.disabled = true;
            this.stateSelect.appendChild(option);
            return;
        }

        states.forEach(state => {
            const option = document.createElement('option');
            option.value = state;
            option.textContent = state;
            this.stateSelect.appendChild(option);
        });

        const defaultOption = this.stateSelect.querySelector('option[value=""]');
        defaultOption.textContent = `All States/Provinces (${states.length} available)`;
        
        // Add animation to state selector
        this.stateSelect.style.animation = 'slideIn 0.5s ease';
    }

    applyFilters() {
        let filtered = [...this.universities];
        
        // Apply state filter
        const selectedState = this.stateSelect.value;
        if (selectedState) {
            filtered = filtered.filter(uni => 
                uni['state-province'] && 
                uni['state-province'].toLowerCase().includes(selectedState.toLowerCase())
            );
        }

        // Apply type filter
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(uni => {
                const name = uni.name.toLowerCase();
                if (this.currentFilter === 'public') {
                    return name.includes('state') || name.includes('public') || 
                           name.includes('national') || name.includes('government');
                } else if (this.currentFilter === 'private') {
                    return !name.includes('state') && !name.includes('public') && 
                           !name.includes('national') && !name.includes('government');
                }
                return true;
            });
        }

        this.filteredUniversities = filtered;
        this.displayUniversities(filtered);
        this.updateResultsCount(filtered.length, this.universities.length);
    }

    handleFilterClick(filterBtn) {
        document.querySelectorAll('.filter-btn').forEach(btn => 
            btn.classList.remove('active')
        );
        
        filterBtn.classList.add('active');
        this.currentFilter = filterBtn.dataset.filter;
        
        // Add click animation
        filterBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            filterBtn.style.transform = 'scale(1)';
        }, 150);
        
        this.applyFilters();
    }

    displayUniversities(universities) {
        this.universityGrid.innerHTML = '';
        this.noResults.style.display = 'none';

        if (universities.length === 0) {
            this.noResults.style.display = 'block';
            return;
        }

        universities.forEach((university, index) => {
            const card = this.createUniversityCard(university);
            card.style.animationDelay = `${index * 0.1}s`;
            card.style.animation = 'slideUp 0.6s ease forwards';
            this.universityGrid.appendChild(card);
        });
    }

    createUniversityCard(university) {
        const card = document.createElement('div');
        card.className = 'university-card';
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';

        const websiteUrl = university.web_pages && university.web_pages[0] 
            ? university.web_pages[0] 
            : '#';

        card.innerHTML = `
            <div class="university-name">${university.name}</div>
            <div class="university-details">
                <div class="detail-item">
                    <span class="detail-icon">🌍</span>
                    <span><strong>Country:</strong> ${university.country || 'Not specified'}</span>
                </div>
                ${university['state-province'] ? `
                    <div class="detail-item">
                        <span class="detail-icon">📍</span>
                        <span><strong>State/Province:</strong> ${university['state-province']}</span>
                    </div>
                ` : ''}
                ${university.domains && university.domains[0] ? `
                    <div class="detail-item">
                        <span class="detail-icon">🌐</span>
                        <span><strong>Domain:</strong> ${university.domains[0]}</span>
                    </div>
                ` : ''}
            </div>
            ${websiteUrl !== '#' ? `
                <a href="${websiteUrl}" target="_blank" class="website-link">
                    Visit Website 🔗
                </a>
            ` : ''}
        `;

        // Add hover effects
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-8px) scale(1.02)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });

        return card;
    }

    showLoading(show) {
        this.loadingContainer.style.display = show ? 'block' : 'none';
        this.universityGrid.style.display = show ? 'none' : 'grid';
        this.noResults.style.display = 'none';
    }

    showError(message) {
        this.errorContainer.innerHTML = `
            <div class="error-message">
                ⚠️ ${message}
            </div>
        `;
        this.errorContainer.style.display = 'block';
        
        // Add shake animation to error
        const errorMsg = this.errorContainer.querySelector('.error-message');
        errorMsg.style.animation = 'shake 0.5s ease-in-out';
    }

    clearError() {
        this.errorContainer.style.display = 'none';
        this.errorContainer.innerHTML = '';
    }

    updateResultsCount(filtered, total) {
        const countElement = this.resultsCount;
        
        if (total === 0) {
            countElement.textContent = 'Ready to search universities worldwide';
            countElement.style.color = 'rgba(255, 255, 255, 0.7)';
        } else if (filtered === total) {
            countElement.textContent = `Found ${total} universities`;
            countElement.style.color = '#00b894';
            countElement.style.fontWeight = '700';
        } else {
            countElement.textContent = `Showing ${filtered} of ${total} universities`;
            countElement.style.color = '#fdcb6e';
            countElement.style.fontWeight = '600';
        }
        
        // Add count animation
        countElement.style.transform = 'scale(1.1)';
        setTimeout(() => {
            countElement.style.transform = 'scale(1)';
        }, 200);
    }

    // Initialize additional features
    init() {
        // Add CSS animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes slideIn {
                from {
                    opacity: 0;
                    transform: translateX(-20px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
            
            @keyframes pulse {
                0% { opacity: 0.7; }
                100% { opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    const finder = new UniversityFinder();
    finder.init();
    
    // Add some fun Easter eggs
    console.log('🎓 University Finder loaded successfully!');
    console.log('💡 Tip: Try searching for countries like "India", "United States", or "Canada"');
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        document.getElementById('countryInput').focus();
        console.log('🔍 Quick search activated!');
    }
});