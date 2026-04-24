// Mock Authentication API for Development (when no backend is available)
// This simulates a real API using localStorage for data persistence

const MOCK_USERS_KEY = 'pm_internship_mock_users';
const MOCK_TOKEN_PREFIX = 'mock_token_';

// Helper to get all mock users from localStorage
const getMockUsers = () => {
    const users = localStorage.getItem(MOCK_USERS_KEY);
    return users ? JSON.parse(users) : [];
};

// Helper to save mock users to localStorage
const saveMockUsers = (users) => {
    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
};

// Generate a simple mock JWT token
const generateMockToken = (email) => {
    return `${MOCK_TOKEN_PREFIX}${btoa(email)}_${Date.now()}`;
};

// Mock API responses with realistic delays
const mockDelay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const mockAuthAPI = {
    signup: async (data) => {
        await mockDelay();

        const users = getMockUsers();
        const { name, email, password } = data;

        // Check if user already exists
        if (users.find(u => u.email === email)) {
            throw {
                response: {
                    data: { detail: 'Email already registered' }
                }
            };
        }

        // Create new user
        const newUser = {
            id: users.length + 1,
            name,
            email,
            password, // In real app, this would be hashed!
            createdAt: new Date().toISOString(),
            profileComplete: false
        };

        users.push(newUser);
        saveMockUsers(users);

        // Generate token
        const access_token = generateMockToken(email);

        return {
            data: { access_token }
        };
    },

    login: async (data) => {
        await mockDelay();

        const users = getMockUsers();
        const { email, password } = data;

        // Find user
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            throw {
                response: {
                    data: { detail: 'Invalid email or password' }
                }
            };
        }

        // Generate token
        const access_token = generateMockToken(email);

        return {
            data: { access_token }
        };
    },

    getProfile: async () => {
        await mockDelay(200);

        const token = localStorage.getItem('token');

        if (!token || !token.startsWith(MOCK_TOKEN_PREFIX)) {
            throw {
                response: { status: 401, data: { detail: 'Invalid token' } }
            };
        }

        // Extract email from token
        const tokenParts = token.replace(MOCK_TOKEN_PREFIX, '').split('_');
        const email = atob(tokenParts[0]);

        // Find user
        const users = getMockUsers();
        const user = users.find(u => u.email === email);

        if (!user) {
            throw {
                response: { status: 401, data: { detail: 'User not found' } }
            };
        }

        // Return user profile (without password)
        const { password, ...userProfile } = user;
        return {
            data: userProfile
        };
    }
};

export const mockDashboardAPI = {
    getStats: async () => {
        await mockDelay(300);
        return {
            data: {
                recommended_count: 12,
                applied_count: 3,
                skill_match_score: 78,
                placement_probability: 'High'
            }
        };
    },

    getRecommendations: async () => {
        await mockDelay(400);
        return {
            data: {
                recommendations: [
                    {
                        internship: {
                            id: 1,
                            title: 'Software Development Intern',
                            company: 'Tech Solutions Pvt Ltd',
                            location: 'Bangalore',
                            duration_months: 6,
                            stipend: 15000,
                            match_score: 85
                        },
                        explanation: {
                            skill_match: 'Strong match in Python, React, and Database skills',
                            education_match: 'Aligned with Computer Science background',
                            location_match: 'Matches your preferred location',
                            success_rate: 'High placement rate for similar profiles'
                        }
                    }
                ]
            }
        };
    }
};

export const mockCandidatesAPI = {
    create: async (data) => {
        await mockDelay(500);

        // Save profile data to localStorage
        const token = localStorage.getItem('token');
        if (token && token.startsWith(MOCK_TOKEN_PREFIX)) {
            const tokenParts = token.replace(MOCK_TOKEN_PREFIX, '').split('_');
            const email = atob(tokenParts[0]);

            const users = getMockUsers();
            const userIndex = users.findIndex(u => u.email === email);

            if (userIndex !== -1) {
                // Merge all profile data from 7-step wizard
                users[userIndex] = {
                    ...users[userIndex],
                    profileData: data,
                    profileComplete: true,
                    profileCompletedAt: new Date().toISOString(),
                    // Include key fields at top level for easy access
                    name: data.fullName || users[userIndex].name,
                    email: data.email || users[userIndex].email,
                };
                saveMockUsers(users);

                // Return updated user profile
                const { password, ...userProfile } = users[userIndex];
                return {
                    data: {
                        success: true,
                        profile: userProfile
                    }
                };
            }
        }

        return { data: { success: true } };
    },

    uploadResume: async (file) => {
        await mockDelay(1000);

        // Mock resume parsing
        return {
            data: {
                parsed_data: {
                    name: 'Sample Name',
                    education: 'B.Tech Computer Science',
                    skills: ['Python', 'JavaScript', 'React'],
                    location_preference: 'Bangalore'
                }
            }
        };
    }
};

export const mockInternshipsAPI = {
    getAll: async (params) => {
        await mockDelay(400);
        return {
            data: {
                internships: [
                    {
                        id: 1,
                        title: 'Software Development Intern',
                        company: 'Tech Corp',
                        location: 'Bangalore',
                        stipend: 15000
                    },
                    {
                        id: 2,
                        title: 'Data Science Intern',
                        company: 'Analytics Inc',
                        location: 'Mumbai',
                        stipend: 18000
                    }
                ]
            }
        };
    },

    getById: async (id) => {
        await mockDelay(300);
        return {
            data: {
                id,
                title: 'Software Development Intern',
                company: 'Tech Corp',
                description: 'Work on exciting projects',
                location: 'Bangalore',
                stipend: 15000
            }
        };
    },

    getSectors: async () => {
        await mockDelay(200);
        return {
            data: {
                sectors: ['Technology', 'Finance', 'Healthcare', 'Education', 'Manufacturing']
            }
        };
    },

    getSkills: async (sector) => {
        await mockDelay(200);
        const skillsBySector = {
            'Technology': ['Python', 'JavaScript', 'React', 'Node.js', 'Java', 'SQL', 'Git', 'AWS'],
            'Finance': ['Excel', 'Financial Analysis', 'Accounting', 'Risk Management'],
            'Healthcare': ['Medical Research', 'Patient Care', 'Healthcare Management'],
            'Education': ['Teaching', 'Curriculum Development', 'Student Assessment'],
            'Manufacturing': ['Quality Control', 'Supply Chain', 'Process Optimization']
        };

        return {
            data: {
                skills: skillsBySector[sector] || []
            }
        };
    }
};

export const mockApplicationsAPI = {
    getAll: async () => {
        await mockDelay(300);
        return {
            data: {
                applications: []
            }
        };
    },

    apply: async (internshipId) => {
        await mockDelay(500);
        return {
            data: { success: true, message: 'Application submitted successfully' }
        };
    },

    getGapAnalysis: async (candidateId, internshipId) => {
        await mockDelay(400);
        return {
            data: {
                matching_skills: ['Python', 'JavaScript'],
                missing_skills: ['AWS', 'Docker'],
                recommendations: 'Consider taking online courses in AWS and Docker'
            }
        };
    }
};
