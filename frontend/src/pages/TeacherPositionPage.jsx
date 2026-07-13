import React, { useState, useEffect } from 'react';
import { Table, Button, Drawer, Form, Input, message, Tag, Space, Radio } from 'antd';
import { PlusOutlined, EllipsisOutlined } from '@ant-design/icons';
import { getTeacherPositions, createTeacherPosition } from '../services/api';
import { getApiErrorMessage, isFormValidationError } from '../utils/errors';

const TeacherPositionPage = () => {
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [form] = Form.useForm();

    const fetchPositions = async () => {
        setLoading(true);
        try {
            const res = await getTeacherPositions();
            setPositions(res.data);
        } catch (error) {
            message.error(getApiErrorMessage(error, 'Tải danh sách vị trí thất bại'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPositions();
    }, []);

    const showDrawer = () => {
        form.resetFields();
        form.setFieldsValue({ isActive: true }); // Giá trị mặc định
        setDrawerVisible(true);
    };

    const onCloseDrawer = () => {
        setDrawerVisible(false);
    };

    const handleCreatePosition = async () => {
        try {
            const values = await form.validateFields();
            await createTeacherPosition(values);
            message.success('Tạo vị trí công tác thành công!');
            onCloseDrawer();
            fetchPositions();
        } catch (error) {
            if (!isFormValidationError(error)) {
                message.error(getApiErrorMessage(error, 'Tạo vị trí thất bại'));
            }
        }
    };

    const columns = [
        { title: 'STT', render: (text, record, index) => index + 1 },
        { title: 'Mã', dataIndex: 'code', key: 'code' },
        { title: 'Tên', dataIndex: 'name', key: 'name' },
        {
            title: 'Trạng thái',
            dataIndex: 'isActive',
            key: 'isActive',
            render: isActive => (
                <Tag color={isActive ? 'success' : 'default'}>{isActive ? 'Hoạt động' : 'Ngừng'}</Tag>
            ),
        },
        { title: 'Mô tả', dataIndex: 'des', key: 'des' },
        {
            title: '',
            key: 'action',
            render: () => <Button type="text" icon={<EllipsisOutlined />} />,
        },
    ];

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                <Space>
                    <Button type="primary" icon={<PlusOutlined />} onClick={showDrawer}>
                        Tạo
                    </Button>
                    <Button>Làm mới</Button>
                </Space>
            </div>
            <Table
                dataSource={positions}
                columns={columns}
                rowKey="_id"
                loading={loading}
                bordered
            />

            <Drawer
                title="Vị trí công tác"
                width={400}
                onClose={onCloseDrawer}
                visible={drawerVisible}
                footer={
                    <Space style={{ float: 'right' }}>
                        <Button onClick={onCloseDrawer}>Hủy</Button>
                        <Button onClick={handleCreatePosition} type="primary">
                            Lưu
                        </Button>
                    </Space>
                }
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="code" label="Mã" rules={[{ required: true, message: 'Vui lòng nhập mã vị trí' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="name" label="Tên" rules={[{ required: true, message: 'Vui lòng nhập tên vị trí' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="des" label="Mô tả" rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}>
                        <Input.TextArea rows={4} />
                    </Form.Item>
                    <Form.Item name="isActive" label="Trạng thái" rules={[{ required: true }]}>
                        <Radio.Group>
                            <Radio.Button value={true}>Hoạt động</Radio.Button>
                            <Radio.Button value={false}>Ngừng</Radio.Button>
                        </Radio.Group>
                    </Form.Item>
                </Form>
            </Drawer>
        </>
    );
};

export default TeacherPositionPage;