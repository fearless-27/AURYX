import LoginUI from '../components/LoginUI';

const LoginPage = () => {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 md:p-10">
            <div className="w-full max-w-7xl">
                <LoginUI />
            </div>
        </div>
    );
};

export default LoginPage;
