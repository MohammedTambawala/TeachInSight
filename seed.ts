import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './backend/models/User';
import Teacher from './backend/models/Teacher';
import Review from './backend/models/Review';

export async function seedDatabase() {
    try {
        const teacherCount = await Teacher.countDocuments();
        if (teacherCount > 0) {
            console.log('🌱 Database already seeded. Skipping...');
            return;
        }

        console.log('🌱 Seeding database...');

        const hashedPassword = await bcrypt.hash('password123', 10);

        // Create Students
        const studentsData = [
            { name: 'Alice Johnson', email: 'alice@example.com', password: hashedPassword, role: 'student', avatar: 'https://i.pravatar.cc/150?u=alice' },
            { name: 'Bob Smith', email: 'bob@example.com', password: hashedPassword, role: 'student', avatar: 'https://i.pravatar.cc/150?u=bob' },
            { name: 'Charlie Brown', email: 'charlie@example.com', password: hashedPassword, role: 'student', avatar: 'https://i.pravatar.cc/150?u=charlie' },
            { name: 'David Wilson', email: 'david@example.com', password: hashedPassword, role: 'student', avatar: 'https://i.pravatar.cc/150?u=david' },
            { name: 'Eve Davis', email: 'eve@example.com', password: hashedPassword, role: 'student', avatar: 'https://i.pravatar.cc/150?u=eve' },
        ];

        const students = await User.insertMany(studentsData);

        // Create Teachers
        const teachersData = [
            { name: 'Dr. Sarah Miller', email: 'sarah@example.com', dept: 'Mathematics', subjects: ['Calculus', 'Linear Algebra'], bio: 'Passionate about making math accessible to everyone.' },
            { name: 'Prof. James Wilson', email: 'james@example.com', dept: 'Computer Science', subjects: ['Data Structures', 'Algorithms'], bio: 'Loves coding and teaching students how to build scalable systems.' },
            { name: 'Dr. Emily Chen', email: 'emily@example.com', dept: 'Physics', subjects: ['Quantum Mechanics', 'Thermodynamics'], bio: 'Exploring the mysteries of the universe with my students.' },
            { name: 'Prof. Robert Brown', email: 'robert@example.com', dept: 'History', subjects: ['Ancient Civilizations', 'Modern History'], bio: 'History is the key to understanding our future.' },
            { name: 'Dr. Lisa Garcia', email: 'lisa@example.com', dept: 'Biology', subjects: ['Genetics', 'Microbiology'], bio: 'Fascinated by the complexity of life at the microscopic level.' },
            { name: 'Prof. Michael Taylor', email: 'michael@example.com', dept: 'Chemistry', subjects: ['Organic Chemistry', 'Biochemistry'], bio: 'Chemistry is everywhere! Let\'s discover it together.' },
            { name: 'Dr. Karen White', email: 'karen@example.com', dept: 'Literature', subjects: ['English Literature', 'Creative Writing'], bio: 'Dedicated to the power of storytelling and critical thinking.' },
            { name: 'Prof. Thomas Anderson', email: 'thomas@example.com', dept: 'Economics', subjects: ['Macroeconomics', 'Microeconomics'], bio: 'Understanding the forces that shape our global economy.' },
            { name: 'Dr. Susan Martinez', email: 'susan@example.com', dept: 'Psychology', subjects: ['Cognitive Psychology', 'Social Psychology'], bio: 'Helping students understand the human mind and behavior.' },
            { name: 'Prof. David Clark', email: 'david.c@example.com', dept: 'Engineering', subjects: ['Mechanical Engineering', 'Robotics'], bio: 'Building the future, one gear at a time.' },
            { name: 'Dr. Nancy Lee', email: 'nancy@example.com', dept: 'Art', subjects: ['Art History', 'Fine Arts'], bio: 'Art is the expression of the soul.' },
            { name: 'Prof. Kevin Wright', email: 'kevin@example.com', dept: 'Music', subjects: ['Music Theory', 'Composition'], bio: 'Bringing harmony to the classroom.' },
        ];

        for (const t of teachersData) {
            const user = await User.create({
                name: t.name,
                email: t.email,
                password: hashedPassword,
                role: 'teacher',
                avatar: `https://i.pravatar.cc/150?u=${t.email}`
            });

            const teacher = await Teacher.create({
                userId: user._id,
                department: t.dept,
                subjects: t.subjects,
                bio: t.bio,
                isVerified: true
            });

            // Create some reviews for each teacher
            const numReviews = Math.floor(Math.random() * 5) + 2; // 2-6 reviews
            let totalRating = 0;
            let wouldTakeAgainCount = 0;

            for (let i = 0; i < numReviews; i++) {
                const student = students[Math.floor(Math.random() * students.length)];
                const rating = Math.floor(Math.random() * 3) + 3; // 3-5 stars
                const wouldTakeAgain = rating >= 4;

                const comments = [
                    'Great teacher, very helpful!',
                    'The lectures are a bit fast, but the content is good.',
                    'Very knowledgeable and passionate about the subject.',
                    'Hard exams, but you learn a lot.',
                    'Best teacher I have ever had!',
                    'Always available for doubts.',
                    'Makes complex topics easy to understand.',
                    'Highly recommended for this course.'
                ];

                const comment = comments[Math.floor(Math.random() * comments.length)];

                await Review.create({
                    studentId: student._id,
                    teacherId: teacher._id,
                    rating,
                    comment,
                    wouldTakeAgain,
                    sentiment: rating >= 4 ? 'positive' : 'neutral'
                });

                totalRating += rating;
                if (wouldTakeAgain) wouldTakeAgainCount++;
            }

            // Update teacher stats
            await Teacher.findByIdAndUpdate(teacher._id, {
                averageRating: totalRating / numReviews,
                reviewCount: numReviews,
                wouldTakeAgainCount,
                totalTakeAgainResponses: numReviews,
                sentimentScore: (wouldTakeAgainCount / numReviews) * 100
            });
        }

        console.log('✅ Database seeded successfully!');
    } catch (err) {
        console.error('❌ Error seeding database:', err);
    }
}
