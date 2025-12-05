import { Router } from 'express';
import { teachersService } from './teachers.service';

const router = Router();

// Get all teachers
router.get('/', async (req, res) => {
    try {
        const teachers = await teachersService.getAllTeachers();
        res.json({ success: true, data: teachers });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get teacher by ID
router.get('/:id', async (req, res) => {
    try {
        const teacher = await teachersService.getTeacherById(req.params.id);
        if (!teacher) {
            return res.status(404).json({ success: false, error: 'Teacher not found' });
        }
        res.json({ success: true, data: teacher });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create teacher
router.post('/', async (req, res) => {
    try {
        const teacher = await teachersService.createTeacher(req.body);
        res.status(201).json({ success: true, data: teacher });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update teacher
router.put('/:id', async (req, res) => {
    try {
        const teacher = await teachersService.updateTeacher(req.params.id, req.body);
        res.json({ success: true, data: teacher });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete teacher
router.delete('/:id', async (req, res) => {
    try {
        await teachersService.deleteTeacher(req.params.id);
        res.json({ success: true, message: 'Teacher deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get teacher's groups
router.get('/:id/groups', async (req, res) => {
    try {
        const groups = await teachersService.getTeacherGroups(req.params.id);
        res.json({ success: true, data: groups });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get teacher's students
router.get('/:id/students', async (req, res) => {
    try {
        const students = await teachersService.getTeacherStudents(req.params.id);
        res.json({ success: true, data: students });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get teacher statistics
router.get('/:id/stats', async (req, res) => {
    try {
        const stats = await teachersService.getTeacherStats(req.params.id);
        res.json({ success: true, data: stats });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;
