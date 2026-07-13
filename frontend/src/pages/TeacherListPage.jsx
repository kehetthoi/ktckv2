import React, { useState, useEffect } from 'react';
import { Table, Button, message, Tag, Input, Space, Avatar, Typography } from 'antd';
import { PlusOutlined, UserOutlined } from '@ant-design/icons';
import { getTeachers } from '../services/api';
import CreateTeacherDrawer from '../components/CreateTeacherDrawer';
import { getApiErrorMessage } from '../utils/errors';

const { Text } = Typography;

const TeacherListPage = () => {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
    });

    const fetchTeachers = async (page = 1, limit = 10) => {
        setLoading(true);
        try {
            const res = await getTeachers(page, limit);
            setTeachers(res.data.data);
            setPagination({
                current: res.data.currentPage,
                pageSize: limit,
                total: res.data.totalItems,
            });
        } catch (error) {
            message.error(getApiErrorMessage(error, 'Tải danh sách giáo viên thất bại'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeachers(pagination.current, pagination.pageSize);
    }, []);

    const handleTableChange = (pagination) => {
        fetchTeachers(pagination.current, pagination.pageSize);
    };

    const handleCreateSuccess = () => {
        setDrawerVisible(false);
        fetchTeachers(1, pagination.pageSize);
    };

    const columns = [
        {
            title: 'Giáo viên',
            dataIndex: 'name',
            key: 'name',
            render: (text, record) => (
                <Space>
                    <Avatar icon={<UserOutlined />} />
                    <div>
                        <Text strong>{record.name}</Text><br />
                        <Text type="secondary">{record.email}</Text><br/>
                        <Text type="secondary">{record.phoneNumber}</Text>
                    </div>
                </Space>
            ),
        },
        { 
            title: 'Trình độ (cao nhất)', 
            dataIndex: 'degrees', 
            key: 'degrees',
            render: text => text.split(';')[0] 
        },
        { 
            title: 'TT Công tác', 
            dataIndex: 'teacherPositions', 
            key: 'teacherPositions' 
        },
        { 
            title: 'Địa chỉ', 
            dataIndex: 'address', 
            key: 'address' 
        },
        {
            title: 'Trạng thái',
            dataIndex: 'isActive',
            key: 'isActive',
            render: isActive => <Tag color={isActive ? 'success' : 'default'}>{isActive ? 'Đang công tác' : 'Đã nghỉ'}</Tag>,
        },
        {
            title: 'Hành động',
            key: 'action',
            render: () => <Button type="link">Chi tiết</Button>,
        },
    ];

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <Input.Search placeholder="Tìm kiếm thông tin" style={{ width: 300 }} />
                <Space>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => setDrawerVisible(true)}>
                        Tạo mới
                    </Button>
                    <Button>Tải lại</Button>
                </Space>
            </div>
            <Table
                dataSource={teachers}
                columns={columns}
                rowKey="_id"
                loading={loading}
                pagination={pagination}
                onChange={handleTableChange}
                bordered
            />
            <CreateTeacherDrawer
                visible={drawerVisible}
                onClose={() => setDrawerVisible(false)}
                onSuccess={handleCreateSuccess}
            />
        </>
    );
};

export default TeacherListPage;