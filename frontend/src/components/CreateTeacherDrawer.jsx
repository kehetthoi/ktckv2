import React, { useState, useEffect } from 'react';
import {
    Drawer, Form, Button, Col, Row, Input, Select, DatePicker, message,
    Upload, Avatar, Typography, Space, Divider, Checkbox
} from 'antd';
import { PlusOutlined, UserOutlined, MinusCircleOutlined } from '@ant-design/icons';
import { getTeacherPositions, createTeacher } from '../services/api';
import { getApiErrorMessage, isFormValidationError } from '../utils/errors';

const { Option } = Select;
const { Title } = Typography;
const CreateTeacherDrawer = ({ visible, onClose, onSuccess }) => {
    const [form] = Form.useForm();
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (visible) {
            const fetchPositions = async () => {
                try {
                    const res = await getTeacherPositions();
                    setPositions(res.data);
                } catch (error) {
                    message.error(getApiErrorMessage(error, 'Không tải được danh sách vị trí công tác'));
                }
            };
            fetchPositions();
        }
    }, [visible]);
    const handleCreate = async () => {
        try {
            setLoading(true);
            const values = await form.validateFields();
            const formattedValues = {
                ...values,
                dob: values.dob ? values.dob.toISOString() : null,
                startDate: values.startDate ? values.startDate.toISOString() : null,
            };
            await createTeacher(formattedValues);
            message.success('Tạo thông tin giáo viên thành công!');
            onSuccess();
            form.resetFields();
        } catch (error) {
            if (!isFormValidationError(error)) {
                message.error(getApiErrorMessage(error, 'Tạo giáo viên thất bại'));
            }
        } finally {
            setLoading(false);
        }
    };
    return (
        <Drawer
            title="Tạo thông tin giáo viên"
            width={720}
            onClose={onClose}
            visible={visible}
            footer={
                <div style={{ textAlign: 'right' }}>
                    <Button onClick={onClose} style={{ marginRight: 8 }}>
                        Hủy
                    </Button>
                    <Button onClick={handleCreate} type="primary" loading={loading}>
                        Lưu
                    </Button>
                </div>
            }
        >
            <Form layout="vertical" form={form}>
                <Row gutter={16}>
                    <Col span={6}>
                        <Avatar size={100} icon={<UserOutlined />} />
                        <Upload>
                            <Button style={{marginTop: '8px'}}>Chọn ảnh</Button>
                        </Upload>
                    </Col>
                    <Col span={18}>
                        <Title level={5}>Thông tin cá nhân</Title>
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item name="name" label="Họ và tên" rules={[{ required: true }]}>
                                    <Input placeholder="VD: Nguyễn Văn A" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="dob" label="Ngày sinh" rules={[{ required: true }]}>
                                    <DatePicker style={{ width: '100%' }} placeholder="Chọn ngày sinh" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                             <Col span={12}>
                                <Form.Item name="phoneNumber" label="Số điện thoại" rules={[{ required: true }]}>
                                    <Input placeholder="Nhập số điện thoại" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
                                    <Input placeholder="example@school.edu.vn" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item name="identity" label="Số CCCD" rules={[{ required: true }]}>
                                    <Input placeholder="Nhập số CCCD" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="address" label="Quê quán" rules={[{ required: true }]}>
                                    <Input placeholder="Địa chỉ thường trú" />
                                </Form.Item>
                            </Col>
                        </Row>
                    </Col>
                </Row>

                <Divider />

                <Title level={5}>Thông tin công tác</Title>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item name="teacherPositions" label="Vị trí công tác" rules={[{ required: true }]}>
                            <Select mode="multiple" placeholder="Chọn các vị trí công tác">
                                {positions.map(pos => <Option key={pos._id} value={pos._id}>{pos.name}</Option>)}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                         <Form.Item name="startDate" label="Ngày bắt đầu công tác">
                            <DatePicker style={{ width: '100%' }} />
                        </Form.Item>
                    </Col>
                </Row>
                
                <Divider />

                <Title level={5}>Học vị</Title>
                 <Form.List name="degrees">
                    {(fields, { add, remove }) => (
                        <>
                            {fields.map(({ key, name, ...restField }) => (
                                <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                                    <Form.Item {...restField} name={[name, 'type']} rules={[{ required: true }]}>
                                        <Input placeholder="Bằng cấp (Cử nhân...)" />
                                    </Form.Item>
                                    <Form.Item {...restField} name={[name, 'school']} rules={[{ required: true }]}>
                                        <Input placeholder="Trường" />
                                    </Form.Item>
                                    <Form.Item {...restField} name={[name, 'major']} rules={[{ required: true }]}>
                                        <Input placeholder="Chuyên ngành" />
                                    </Form.Item>
                                    <Form.Item {...restField} name={[name, 'year']} rules={[{ required: true }]}>
                                        <Input type="number" placeholder="Năm TN" />
                                    </Form.Item>
                                    <Form.Item {...restField} name={[name, 'isGraduated']} valuePropName="checked">
                                        <Checkbox>Đã TN</Checkbox>
                                    </Form.Item>
                                    <MinusCircleOutlined onClick={() => remove(name)} />
                                </Space>
                            ))}
                            <Form.Item>
                                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                                    Thêm học vị
                                </Button>
                            </Form.Item>
                        </>
                    )}
                </Form.List>
            </Form>
        </Drawer>
    );
};

export default CreateTeacherDrawer;