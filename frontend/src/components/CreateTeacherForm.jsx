// import React, { useState, useEffect } from 'react';
// import { Form, Input, Button, DatePicker, Select, message, Row, Col } from 'antd';
// import { getTeacherPositions, createTeacher } from '../services/api';

// const { Option } = Select;

// const CreateTeacherForm = ({ onSuccess, onCancel }) => {
//     const [form] = Form.useForm();
//     const [positions, setPositions] = useState([]);
//     const [loading, setLoading] = useState(false);

//     useEffect(() => {
//         // Fetch available positions for the select dropdown
//         const fetchPositions = async () => {
//             try {
//                 const res = await getTeacherPositions();
//                 setPositions(res.data);
//             } catch (error) {
//                 message.error('Failed to load teacher positions');
//             }
//         };
//         fetchPositions();
//     }, []);

//     const onFinish = async (values) => {
//         setLoading(true);
//         try {
//             await createTeacher(values);
//             message.success('Teacher created successfully!');
//             form.resetFields();
//             onSuccess(); // Callback to parent component
//         } catch (error) {
//             message.error(error.response?.data?.message || 'Failed to create teacher');
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <Form form={form} layout="vertical" onFinish={onFinish}>
//             <Row gutter={16}>
//                 <Col span={12}>
//                     <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
//                         <Input />
//                     </Form.Item>
//                 </Col>
//                 <Col span={12}>
//                     <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
//                         <Input />
//                     </Form.Item>
//                 </Col>
//             </Row>
//              <Row gutter={16}>
//                 <Col span={12}>
//                     <Form.Item name="phoneNumber" label="Phone Number">
//                         <Input />
//                     </Form.Item>
//                 </Col>
//                  <Col span={12}>
//                     <Form.Item name="identity" label="Identity Number">
//                         <Input />
//                     </Form.Item>
//                 </Col>
//             </Row>
//             <Form.Item name="address" label="Address">
//                 <Input.TextArea />
//             </Form.Item>
//             <Row gutter={16}>
//                 <Col span={12}>
//                     <Form.Item name="dob" label="Date of Birth">
//                         <DatePicker style={{ width: '100%' }} />
//                     </Form.Item>
//                 </Col>
//                 <Col span={12}>
//                     <Form.Item name="startDate" label="Start Date">
//                         <DatePicker style={{ width: '100%' }} />
//                     </Form.Item>
//                 </Col>
//             </Row>
//             <Form.Item name="teacherPositions" label="Positions">
//                 <Select mode="multiple" placeholder="Select positions">
//                     {positions.map(pos => (
//                         <Option key={pos._id} value={pos._id}>{pos.name}</Option>
//                     ))}
//                 </Select>
//             </Form.Item>
//             {/* You can add a Form.List component here for dynamically adding degrees if needed */}
//             <Form.Item>
//                 <Button onClick={onCancel} style={{ marginRight: 8 }}>
//                     Cancel
//                 </Button>
//                 <Button type="primary" htmlType="submit" loading={loading}>
//                     Create
//                 </Button>
//             </Form.Item>
//         </Form>
//     );
// };

// export default CreateTeacherForm;