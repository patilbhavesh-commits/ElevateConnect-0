import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class Hash {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        System.out.println("hr@123 " + encoder.encode("hr@123"));
        System.out.println("student@123 " + encoder.encode("student@123"));
        System.out.println("alumni@123 " + encoder.encode("alumni@123"));
    }
}
