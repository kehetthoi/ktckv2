import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import { UserOutlined, AppstoreOutlined } from '@ant-design/icons';
import TeacherListPage from './pages/TeacherListPage';
import TeacherPositionPage from './pages/TeacherPositionPage';
import 'antd/dist/reset.css';
import './App.css'; 

const { Content, Sider } = Layout;

function App() {
    return (
        <Router>
            <Layout style={{ minHeight: '100vh' }}>
                <Sider collapsible>
                    <div style={{ height: '32px', margin: '16px', background: 'rgba(255, 255, 255, 0.2)' }} />
                    <Menu theme="dark" mode="inline" defaultSelectedKeys={['1']}>
                        <Menu.Item key="1" icon={<UserOutlined />}>
                            <NavLink to="/">Quản lý giáo viên</NavLink>
                        </Menu.Item>
                        <Menu.Item key="2" icon={<AppstoreOutlined />}>
                            <NavLink to="/positions">Vị trí công tác</NavLink>
                        </Menu.Item>
                    </Menu>
                </Sider>
                <Layout>
                    <Content style={{ margin: '16px' }}>
                        <div style={{ padding: 24, background: '#fff', minHeight: 360 }}>
                            <Routes>
                                <Route path="/" element={<TeacherListPage />} />
                                <Route path="/positions" element={<TeacherPositionPage />} />
                            </Routes>
                        </div>
                    </Content>
                </Layout>
            </Layout>
        </Router>
    );
}

export default App;